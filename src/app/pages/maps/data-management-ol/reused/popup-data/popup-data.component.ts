import {
  Component,
  OnInit,
  Input,
  Output,
  ViewChild,
  EventEmitter,
} from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PopupExtendComponent } from './popup-extend/popup-extend.component';
import {
  LayerFieldsModel,
  LayerListModel,
  PopupDataModel,
  ChildTableModel,
} from '@shared/models/layerlist.model';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { Basic } from '@app/core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { LinkTableMngComponent } from '../../add-on-modules/link-table-mng/link-table-mng.component';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { MapService } from '@app/core/map/services/map.service';
import { DecimalPipe } from '@angular/common';
import { ObjTypeModel } from '@app/shared/models/main.model';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { DrawType } from '@app/core/map/enums/drawType';
import { PopupSize } from '../../shared/configs/popup-size.config';
import { Router } from '@angular/router';
import { isBNH } from '@app/core/lib/check-province-code';
import { PopupLogComponent } from '../../shared/components/popup-log/popup-log.component';
import { PopupLogLeftComponent } from './popup-log-left/popup-log-left.component';
import { PopupService } from '../../shared/services/popup.service';
import { Subscription } from 'rxjs';
import { getUserFeature } from '@app/core/utils/user-params.util';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { LinkTableMngDynamicComponent } from '../../add-on-modules/link-table-mng-dynamic/link-table-mng.component';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'popup-data',
  templateUrl: './popup-data.component.html',
  styleUrls: ['./popup-data.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateY(-100%)' }),
        animate('200ms ease-in', style({ transform: 'translateY(0%)' })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(-100%)' })),
      ]),
    ]),
  ],
  providers: [DecimalPipe],
})
export class PopupDataComponent implements OnInit {
  //#region Input, Output

  @ViewChild(PopupExtendComponent) _popupExtend: PopupExtendComponent;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(LinkTableMngComponent) _linkTableModal: LinkTableMngComponent;
  @ViewChild(LinkTableMngDynamicComponent)
  _linkTableDynamicModal: LinkTableMngDynamicComponent;
  @ViewChild(PopupLogComponent) _popupLog: PopupLogComponent;
  @ViewChild(PopupLogLeftComponent) _popupLogLeft: PopupLogLeftComponent;

  @Input() position: string;
  @Input() set inputListLayers(v: LayerListModel[]) {
    this.listLayers = v;
  }
  @Input() listFieldType: ObjTypeModel[] = [];

  @Output() onClose = new EventEmitter<object>();
  @Output() onDeleteFeature = new EventEmitter<object>();
  @Output() onUpdateFeature = new EventEmitter<object>();
  @Output() onMoveToCoordinates = new EventEmitter<object>();
  @Output() onClosePopupLog = new EventEmitter<object>();

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDA;
  readonly GEO_TYPES = ['GeoPoint', 'GeoPolygon', 'GeoLineString'];
  readonly POPUP_SIZE = PopupSize;
  readonly isBNH = isBNH;
  readonly isAdmin = this._authService.isAdmin();

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  isHiddenPopup: boolean = true;

  _isAdmin: boolean = false;
  _currentRole: string = '';
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  listLayers: LayerListModel[] = [];
  currentLayer: LayerListModel;
  linkTable: ChildTableModel[] = [];
  //popup
  _data: any = {};
  _title: string = '';
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _layerCode: string = '';
  _layerSubCode: string = '';
  _layerType: ModelType = ModelType.Static;
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  // _notShowingFields: string[] = PopupConfig.notShowingFields;
  _notShowingFields: string[] = [];
  _basicInforData: object = {};
  _detailInforData: object = {};
  _currentLayerFields: LayerFieldsModel[] = [];
  _currentPopupInfoCode: string = '';

  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;

  _popupSize: string = PopupSize.MD;

  title: string;
  subTitle: string;
  modalType: string;

  private subscription!: Subscription;

  userFeature = getUserFeature();

  //#endregion

  //#region Constructor

  constructor(
    private _translateService: TranslateService,
    private _mapService: MapService,
    private _toastrService: ToastrService,
    private _layerListService: LayerListService,
    private _basicService: BasicService,
    private _authService: AuthService,
    private _userPermService: UserPermissionService,
    private _decimalPipe: DecimalPipe,
    private _router: Router,
    private popupService: PopupService,
    private _dynamicByAreaService: DynamicByAreaService
  ) {
    this.subscription = this.popupService.popupStates$.subscribe((states) => {
      this.isHiddenPopup ??= !states['popup-data'];
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    //check permission
    this._isAdmin = this._authService.isAdmin();
    this._currentRole = this._authService.getCurrentRole();

    if (!PopupConfig.position.includes(this.position))
      this.position = 'top-left';
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  //#endregion

  //#region Event

  handleToggleInfor($event) {
    const fieldType = $event as ObjTypeModel;
    fieldType.show = fieldType.show == '1' ? '0' : '1';
  }

  handleToggleBasicInfor() {
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  handleToggleDetailInfor() {
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }

  handleTogglePopupMinimize() {
    this._isMinimizePopup = !this._isMinimizePopup;
    this._popupExtend.close();
    this._popupLogLeft.close();
  }

  handleTogglePopupSize(size: string) {
    this._popupSize = size;
    if (this._popupSize === this.POPUP_SIZE.LG) {
      this.popupService.closePopup('popup-log-right');
      this.popupService.closePopup('popup-log-left');
    }
  }

  handleHeaderClick() {
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }

  handleOpenDeleteModal() {
    this.title = 'popup-info-modal-confirm_delete_title';
    this.subTitle = 'popup-info-modal-confirm_delete_subtitle';
    this.modalType = 'delete';
    this.deleteModal.open(this._data);
  }

  handleUpdateFeature() {
    this._popupExtend.close();
    this._popupLogLeft.close();
    this.onUpdateFeature.emit({
      layer: this.currentLayer,
      data: this._data,
      size: this._popupSize,
    });
  }

  handleOpenLinkTableModal(child: any) {
    if (this.currentLayer.type === ModelType.Static)
      this._linkTableModal.open(child, this._data, this.currentLayer);
    if (this.currentLayer.type === ModelType.Dynamic)
      this._linkTableDynamicModal.open(child, this._data, this.currentLayer);
  }

  handleActionLinkTable() {
    this.reloadPopupData();
  }

  handleRedirectToAttachFile() {
    // const businessCode = this._data.businessCode ? this._data.businessCode : this._data.code;
    const businessCode = this._data.code;
    const objClassCode = this.currentLayer?.code ?? '';
    // const url = `/digitized-records/detail?page=1&sortOrder=asc&sortBy=id&searchKey=&typeCode=file&businessCode=${businessCode}`;
    const url = `/digitized-records?docPage=1&sortOrder=asc&sortBy=id&businessCode=${businessCode}&objClassCode=${objClassCode}`;
    window.open(url, '_blank');
  }

  handleShareLink() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    const message = this._translateService.instant(
      'global_share_copy_link_success'
    );
    this._toastrService.success(message);
  }

  handleGoToCertificateLog(currentLayer: LayerListModel) {
    const businessCode = this._data.businessCode ?? this._data.code;
    this._router.navigate(['data-management', 'certificate-log'], {
      queryParams: {
        objClassCode: currentLayer.code,
        businessCode: businessCode,
      },
    });
  }

  handleOpenPopupLog($event) {
    this._popupSize = this.POPUP_SIZE.MD;
    this._popupLog?.open(
      this._data.id,
      PopupSize.MD,
      null,
      this._currentLayerFields
    );
  }

  handleOpenPopupLogLeft($event) {
    let objClassCode = this.currentLayer?.code ?? '';
    this._popupSize = this.POPUP_SIZE.MD;
    this._popupLogLeft?.open(
      this._data.id,
      PopupSize.MD,
      null,
      this._currentLayerFields,
      objClassCode
    );
  }

  //#endregion

  //#region Data

  reloadPopupData() {
    // this._mapService
    //   .getFeatureOfLayerById(this._data.id, this._layerCode, this._layerSubCode)
    //   .subscribe(
    //     (rs) => {
    //       let result = rs as ApiReturnModel;
    //       if (result.code == 0) {
    //         this._data = result.data;
    //         this.checkNotSharingFields(this._currentLayerFields);
    //       } else {
    //         if (!this._authService.checkInvalidResponse(result))
    //           this._toastrService.error(result.message);
    //       }
    //     },
    //     (error) => {
    //       this._toastrService.error(error.message);
    //     }
    //   );

    this._dynamicByAreaService
      .getObjectById(
        this._data.id,
        this._layerCode,
        this._layerSubCode,
        this._FUNC_MODULE_CODE,
        this._layerType
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._data = result.data;
            this.checkNotSharingFields(this._currentLayerFields);
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  getLayerFields(layerCode, layerSubCode) {
    this._layerListService.getLayerFields(layerCode, layerSubCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._currentLayerFields = result.data as LayerFieldsModel[];
          this._currentLayerFields = this._currentLayerFields.filter(
            (objField) =>
              objField?.componentUI && objField?.[ObjectFieldShowType.View]
          );
          this.checkNotSharingFields(this._currentLayerFields);
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  deleteFeature($event) {
    const id = $event.id;
    const objClassCode = this._layerCode ?? '';
    const objClassSubCode = this._layerSubCode ?? '';
    const modelType = this.currentLayer.type;

    this._dynamicByAreaService
      .deleteObject(
        id,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('popup-info-modal-delete_success')
            );
            // publish add success to Main Component
            this.onDeleteFeature.emit({
              code: this._layerCode,
              subCode: this._layerSubCode,
            });
            // remove modal and popup
            this.deleteModal.close();
            this.close();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  getCurrentLayerForPopup(code: string, subCode: string) {
    for (let item of this.listLayers) {
      if (item.code === code && item.subCode === subCode) return item;
    }
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  originalOrder() {
    return 0;
  }

  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1;
    } else {
      return -1;
    }
  };

  open(
    title: string,
    data: object,
    code: string,
    subCode: string,
    layerType: ModelType
  ) {
    this._popupExtend.close();
    this._popupLogLeft.close();
    this.isHiddenPopup = false;
    this.popupService.openPopup('popup-data');
    this._isMinimizePopup = false;
    this._currentLayerFields = [];
    this._currentPopupInfoCode = '';

    this._title = '' + title;
    this._data = data;
    this._layerCode = code;
    this._layerSubCode = subCode;
    this._layerType = layerType;
    this._isShowBasicInfor = true;
    this._isShowDetailInfor = true;

    this.getLayerFields(this._layerCode, this._layerSubCode);

    this.currentLayer = this.getCurrentLayerForPopup(
      this._layerCode,
      this._layerSubCode
    );
    this.linkTable = [];
    if (Basic.checkValidJSONString(this.currentLayer.extra)) {
      let extraData = JSON.parse(this.currentLayer.extra);
      if (extraData.childs) {
        for (let item of extraData.childs) {
          this.linkTable.push(this.processAndRenderColorAndIcon(item));
        }
      }
    }
  }

  close() {
    this.isHiddenPopup = true;
    // this.pubSubService.onClosedPopupData();
    this._popupExtend.close();
    this._popupLogLeft.close();
    this.popupService.closePopup('popup-data');
    this.popupService.closePopup('popup-log-left');
    this.onClose.emit();
  }

  openInfoModal(key: string, title: string, data: any) {
    if (this._currentPopupInfoCode != key) {
      this._currentPopupInfoCode = key;
      this._popupExtend.open(title, this._popupSize, data, this._layerCode);
    } else {
      this._currentPopupInfoCode = '';
      this._popupExtend.close();
      this._popupLogLeft.close();
    }
  }

  refreshData(data: object) {
    if (!data) return;
    this._data = data;
    this.checkNotSharingFields(this._currentLayerFields);
  }

  checkNotSharingFieldByObjType(fieldType: ObjTypeModel) {
    const result = {};
    for (let field of this._currentLayerFields) {
      if (field?.fieldType?.code === fieldType?.code) {
        if (field.allowShare === 0 && this._currentRole === 'LGSP') continue;
        result[Basic.lowercaseFirstLetter(field.code)] = {
          value: this._data[Basic.lowercaseFirstLetter(field.code)],
          name: field.name,
          seqNumber: field.seqNum,
          dataType: field.dataType,
          parentCode: field.parentCode ? field.parentCode : '',
          parentCondition: field.parentCondition ? field.parentCondition : '',
          componentUi: field.componentUI ? field.componentUI : '',
        };
      }
    }

    return result;
  }

  checkNotSharingFields(layerFields: LayerFieldsModel[]) {
    //showing all layerfields & check basic || detail data
    this._basicInforData = [];
    this._detailInforData = [];
    for (let field of layerFields) {
      if (this._basicInforFields.includes(field.code.toLowerCase())) {
        this._basicInforData[Basic.lowercaseFirstLetter(field.code)] = {
          value: this._data[Basic.lowercaseFirstLetter(field.code)],
          name: field.name,
          seqNumber: field.seqNum,
          dataType: field.dataType,
          parentCode: field.parentCode ? field.parentCode : '',
          parentCondition: field.parentCondition ? field.parentCondition : '',
          componentUi: field.componentUI ? field.componentUI : '',
        };
        if (field.allowShare === 0 && this._currentRole === 'LGSP')
          delete this._basicInforData[Basic.lowercaseFirstLetter(field.code)];
      } else {
        if (field?.code === 'StartPointSub') {
          if (this._data.startPointObjClass.code == 'Substation') {
            this._detailInforData[Basic.lowercaseFirstLetter(field.code)] = {
              value: this._data.startPoint,
              name: field.name,
              seqNumber: field.seqNum,
              dataType: field.dataType,
              parentCode: field.parentCode ? field.parentCode : '',
              parentCondition: field.parentCondition
                ? field.parentCondition
                : '',
              componentUi: field.componentUI ? field.componentUI : '',
            };
          }
        } else if (field?.code === 'StartPointPole') {
          if (this._data.startPointObjClass?.code?.includes('ElectricPole')) {
            this._detailInforData[Basic.lowercaseFirstLetter(field.code)] = {
              value: this._data.startPoint,
              name: field.name,
              seqNumber: field.seqNum,
              dataType: field.dataType,
              parentCode: field.parentCode ? field.parentCode : '',
              parentCondition: field.parentCondition
                ? field.parentCondition
                : '',
              componentUi: field.componentUI ? field.componentUI : '',
            };
          }
        } else if (field?.code === 'EndPointSub') {
          if (this._data.endPointObjClass?.code?.includes('Substation')) {
            this._detailInforData[Basic.lowercaseFirstLetter(field.code)] = {
              value: this._data.endPoint,
              name: field.name,
              seqNumber: field.seqNum,
              dataType: field.dataType,
              parentCode: field.parentCode ? field.parentCode : '',
              parentCondition: field.parentCondition
                ? field.parentCondition
                : '',
              componentUi: field.componentUI ? field.componentUI : '',
            };
          }
        } else if (field?.code === 'EndPointPole') {
          if (this._data.endPointObjClass?.code?.includes('ElectricPole')) {
            this._detailInforData[Basic.lowercaseFirstLetter(field.code)] = {
              value: this._data.endPoint,
              name: field.name,
              seqNumber: field.seqNum,
              dataType: field.dataType,
              parentCode: field.parentCode ? field.parentCode : '',
              parentCondition: field.parentCondition
                ? field.parentCondition
                : '',
              componentUi: field.componentUI ? field.componentUI : '',
            };
          }
        } else {
          this._detailInforData[Basic.lowercaseFirstLetter(field.code)] = {
            value: this._data[Basic.lowercaseFirstLetter(field.code)],
            name: field.name,
            seqNumber: field.seqNum,
            dataType: field.dataType,
            parentCode: field.parentCode ? field.parentCode : '',
            parentCondition: field.parentCondition ? field.parentCondition : '',
            componentUi: field.componentUI ? field.componentUI : '',
          };
        }
        if (field.allowShare === 0 && this._currentRole === 'LGSP')
          delete this._detailInforData[Basic.lowercaseFirstLetter(field.code)];
      }
    }
  }

  checkConstraintFieldByAnother(parent: string, condition: string): boolean {
    if (!parent) return true;
    else {
      let checkValueArr = [];
      if (Basic.checkValidJSONString(condition))
        checkValueArr = JSON.parse(condition);
      if (!checkValueArr.length) return true;
      else {
        let bool = false;
        for (let val of checkValueArr) {
          if (
            this._data[Basic.lowercaseFirstLetter(parent)] &&
            this._data[Basic.lowercaseFirstLetter(parent)].code === val
          ) {
            bool = true;
            break;
          }
        }
        return bool;
      }
    }
  }

  checkAndFormatValue(data: PopupDataModel, value: string) {
    if (!value) return value;
    if (data.dataType == 'Date') {
      const [year, month, day] = value.split('-');
      return `${day}-${month}-${year}`;
    } else if (data.dataType == 'DateTime') {
      const [date, time] = value.split(' ');
      const [year, month, day] = date.split('-');
      if (time) return `${time} ${day}-${month}-${year}`;
      else return `${day}-${month}-${year}`;
    } else if (
      ['double', 'int', 'float', 'long'].includes(data?.dataType?.toLowerCase())
    ) {
      const number = this._decimalPipe.transform(value, '1.0-10');
      return number;
    } else {
      return value;
    }
  }

  hasValueByFieldType(fieldType) {
    const result = Object.keys(fieldType)?.length > 0;
    return result;
  }

  formatTextArea(text: string) {
    return AutoFormProcess.formatTextArea(text);
  }

  formatGeoPoint(shapeModel: ShapeModel) {
    const nullMessage = 'Không tồn tại dữ liệu';
    const drawType = shapeModel?.type;
    const coordinates = shapeModel?.coordinates;
    if (!drawType || !coordinates) return nullMessage;

    if (drawType === DrawType.Point) {
      const result = coordinates.join(',') ?? nullMessage;
      return result;
    }

    if (drawType === DrawType.Polygon) {
      const polygonCoordinates = coordinates.map((coordinate) =>
        coordinate.join('<br/>')
      );
      const result = polygonCoordinates ?? nullMessage;
      return result;
    }

    if (drawType === DrawType.LineString) {
      const lineStringCoordinates = coordinates
        .map((coordinate) => coordinate.join(','))
        ?.join('<br/>');
      const result = lineStringCoordinates ?? nullMessage;
      return result;
    }

    return nullMessage;
  }

  formatDate(date: string) {
    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  }

  checkType(value) {
    return typeof value;
  }

  openLinkTable(title: string, tableCode: string, layerCode: string) {
    this._popupExtend.openByUrl(title, tableCode, layerCode);
  }

  checkNotShowingField(field: string) {
    if (this._notShowingFields.includes(field)) return false;
    else return true;
  }

  isValid() {
    const isActiveForLDG = this._basicService.isActiveForLDG();
    const listValidObjClass = ['IndustrialCluster', 'Market', 'PetrolStation'];
    const result =
      isActiveForLDG && listValidObjClass.includes(this._layerCode);
    return result;
  }

  processAndRenderColorAndIcon(child: ChildTableModel) {
    let icon = 'mdi mdi-file-table-box';
    let color = 'success';

    if (child.name.toLowerCase().includes('sự cố')) {
      icon = 'mdi mdi-alert-outline';
      color = 'warning';
    }

    if (child.name.toLowerCase().includes('sản lượng')) {
      icon = 'mdi mdi-weight-kilogram';
      color = 'primary';
    }

    if (
      child.name.toLowerCase().includes('thiết bị') &&
      child.name.toLowerCase().includes('sự cố')
    ) {
      icon = 'mdi mdi-fire-extinguisher';
      color = 'danger';
    }

    if (child.name.toLowerCase().includes('chi tiết')) {
      icon = 'mdi mdi-order-alphabetical-ascending'; //mdi-information-outline
      color = 'success';
    }

    if (child.name.toLowerCase().includes('doanh thu')) {
      icon = 'mdi mdi-currency-usd';
      color = 'warning';
    }

    if (child.name.toLowerCase().includes('doanh nghiệp thuộc cụm')) {
      icon = 'mdi mdi-office-building';
      color = 'danger';
    }

    if (child.name.toLowerCase().includes('biến động')) {
      icon = 'mdi mdi-chart-areaspline';
      color = 'success';
    }

    if (child.name.toLowerCase().includes('biến động doanh nghiệp')) {
      icon = 'mdi mdi-chart-box';
      color = 'warning';
    }

    if (child.name.toLowerCase().includes('quản lý theo năm')) {
      icon = 'mdi mdi-av-timer';
      color = 'warning';
    }

    if (child.name.toLowerCase().includes('kho chứa')) {
      icon = 'mdi mdi-diving-scuba-tank-multiple';
      color = 'info';
    }
    // Huấn luyện kỹ thuật an toàn VLNCN
    if (child.name.toLowerCase().includes('an toàn')) {
      icon = 'mdi mdi-security';
      color = 'success';
    }

    child['iconCode'] = icon;
    child['btnColor'] = color;

    return child;
  }

  isShowCertificateLogButton(currentLayer: LayerListModel) {
    return [
      'ElectricalConsulting',
      'ChemicalEnt',
      'CraftWineProEnt',
      'Elec3MWEnt',
      'ElecDistriEnt',
      'ElectricityUnderRetailEnt',
      'FDIOrganization',
      'FoodCompany',
      'FoodProTraEstabt',
      'GasDepot',
      'GasEnt',
      'GasStation',
      'GasStore',
      'IndExplosivesEnt',
      'IndustryWineProEnt',
      'MinimartCVS',
      'MultiLevelSaleEnt',
      'PetrolEnts',
      'PetrolStation',
      'RepOffice',
      'RetailEstabEcoOrgFIC',
      'RetailProd',
      'RetailStore',
      'Supermarket',
      'SupportIndProdEnt',
      'TobaccoProduceEnt',
      'TobaccoWhlsRetailer',
      'TobaccoWhlsRetailer',
      'WineEnt',
      'WineEnt',
    ].includes(currentLayer?.code);
  }

  //#endregion
}
