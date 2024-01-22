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
import { PopupExtendDynamicComponent } from './popup-extend/popup-extend.component';
import {
  LayerFieldsModel,
  LayerListModel,
  PopupDataModel,
  ChildTableModel,
} from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { LinkTableMngComponent } from '../../add-on-modules/link-table-mng-dynamic/link-table-mng.component';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { DecimalPipe } from '@angular/common';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { TableStatus } from '@app/shared/enums/table-status.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'popup-data-dynamic',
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
export class PopupDataDynamicComponent implements OnInit {
  //#region Input, Output

  @Input() position: string;
  @Input() set inputListLayers(v: LayerListModel[]) {
    this.listLayers = v;
  }

  @Output() onClose = new EventEmitter<object>();
  @Output() onDeleteFeature = new EventEmitter<object>();
  @Output() onUpdateFeature = new EventEmitter<object>();

  @ViewChild(PopupExtendDynamicComponent)
  _popupExtend: PopupExtendDynamicComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild(LinkTableMngComponent) _linkTableModal: LinkTableMngComponent;

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDA;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  isHiddenPopup: boolean = true;

  title: string;
  subTitle: string;
  modalType: string;

  //permission
  _isAdmin: boolean = false;
  _currentRole: string = '';
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  listLayers: LayerListModel[] = [];
  currentLayer: LayerListModel;
  linkTable: ChildTableModel[] = [];
  linkTableDynamic: ChildTableModel[] = [];
  //popup
  _data: any = {};
  _title: string = '';
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _layerCode: string = '';
  _layerSubCode: string = '';
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingFields: string[] = PopupConfig.notShowingFields;
  _basicInforData: object = {};
  _detailInforData: object = {};
  _currentLayerFields: LayerFieldsModel[] = [];
  _currentPopupInfoCode: string = '';

  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;

  _popupSize: string = 'md';

  //#endregion

  //#region Constructor

  constructor(
    private _translateService: TranslateService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _dynamicByAreaService: DynamicByAreaService,
    private _dynamicService: DynamicService,
    private _authService: AuthService,
    private _userPermService: UserPermissionService,
    private _decimalPipe: DecimalPipe
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    //check permission
    this._isAdmin = this._authService.isAdmin();
    this._currentRole = this._authService.getCurrentRole();

    if (!PopupConfig.position.includes(this.position))
      this.position = 'top-left';
  }

  //#endregion

  //#region Event

  handleOpenInfoModal(key: string, title: string, data: any) {
    if (this._currentPopupInfoCode != key) {
      this._currentPopupInfoCode = key;
      this._popupExtend.open(title, this._popupSize, data);
    } else {
      this._currentPopupInfoCode = '';
      this._popupExtend.close();
    }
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
  }

  handleTogglePopupSize(size: string) {
    this._popupSize = size;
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

  handleSubmitDeleteFeature($event) {
    const id = ($event.id ?? $event.Id) as string;
    if (!id) return;
    this._deleteFeature(id);
  }

  handleUpdateFeature() {
    this._popupExtend.close();
    this.onUpdateFeature.emit({
      layer: this.currentLayer,
      data: this._data,
      size: this._popupSize,
    });
  }

  handleOpenLinkTableModal(child: LayerListModel) {
    this._linkTableModal.open(child, this._data, this.currentLayer);
  }

  handleActionLinkTable() {
    this._loadPopupData();
  }

  handleShareLink() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    const message = this._translateService.instant(
      'global_share_copy_link_success'
    );
    this._toastrService.success(message);
  }

  handleRedirectToAttachFile() {
    // const businessCode = this._data.businessCode ? this._data.businessCode : this._data.code;
    const businessCode = this._data.code;
    const objClassCode = this.currentLayer?.code ?? '';
    // const url = `/digitized-records/detail?page=1&sortOrder=asc&sortBy=id&searchKey=&typeCode=file&businessCode=${businessCode}`;
    const url = `/digitized-records?docPage=1&sortOrder=asc&sortBy=id&businessCode=${businessCode}&objClassCode=${objClassCode}`;
    window.open(url, '_blank');
  }

  handleClose($event) {
    this.close();
  }

  //#endregion

  //#region Data

  private _loadPopupData() {
    const id = this._data?.id ?? this._data?.Id ?? '';
    const objClassCode = this._layerCode ?? '';
    const objClassSubCode = this._layerSubCode ?? '';
    const modelType = this.currentLayer.type;

    this._dynamicByAreaService
      .getObjectById(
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

  private _getLayerFields(layerCode, layerSubCode) {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = layerCode ?? '';
    const objClassSubCode = layerSubCode ?? '';
    const enable = 'true';
    const modelType = this.currentLayer.type;

    this._dynamicByAreaService
      .getListViewObjectField(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        enable,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._currentLayerFields = result.data as LayerFieldsModel[];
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

  private _loadDynamicData(objClassCode: string) {
    this.linkTableDynamic = [];
    this._dynamicService
      .getListObjectClassByParentCode(
        'name',
        'asc',
        TableStatus.CreatedAndUpdated,
        objClassCode
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.linkTableDynamic = result.data;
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

  private _deleteFeature(id) {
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

  open(title: string, data: object, code: string, subCode: string) {
    this._popupExtend.close();
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;
    this._currentLayerFields = [];
    this._currentPopupInfoCode = '';

    this._title = '' + title;
    this._data = data;
    this._layerCode = code;
    this._layerSubCode = subCode;
    this._isShowBasicInfor = true;
    this._isShowDetailInfor = true;

    this.currentLayer = this.getCurrentLayerForPopup(
      this._layerCode,
      this._layerSubCode
    );
    this.linkTable = [];

    this._getLayerFields(this._layerCode, this._layerSubCode);

    if (Basic.checkValidJSONString(this.currentLayer.extra)) {
      let extraData = JSON.parse(this.currentLayer.extra);
      if (extraData.childs) {
        for (let item of extraData.childs) {
          this.linkTable.push(this.processAndRenderColorAndIcon(item));
        }
      }
    }
    if (this._basicService.isActiveForVTU())
      this._loadDynamicData(this._layerCode);
  }

  close() {
    this.isHiddenPopup = true;
    // this.pubSubService.onClosedPopupData();
    this._popupExtend.close();
    this.onClose.emit();
  }

  refreshData(data: object) {
    if (!data) return;
    this._data = data;
    this.checkNotSharingFields(this._currentLayerFields);
  }

  checkNotSharingFields(layerFields: LayerFieldsModel[]) {
    //showing all layerfields & check basic || detail data
    this._basicInforData = [];
    this._detailInforData = [];
    for (let field of layerFields) {
      const code =
        this.currentLayer.type === ModelType.Dynamic
          ? field.code
          : Basic.lowercaseFirstLetter(field.code);
      if (this._basicInforFields.includes(field.code.toLowerCase())) {
        this._basicInforData[code] = {
          value: this._data[code],
          name: field.name,
          seqNumber: field.seqNum,
          dataType: field.dataType,
          parentCode: field.parentCode ? field.parentCode : '',
          parentCondition: field.parentCondition ? field.parentCondition : '',
          componentUi: field.componentUI ? field.componentUI : '',
        };
        if (field.allowShare === 0 && this._currentRole === 'LGSP')
          delete this._basicInforData[code];
      } else {
        this._detailInforData[code] = {
          value: this._data[code],
          name: field.name,
          seqNumber: field.seqNum,
          dataType: field.dataType,
          parentCode: field.parentCode ? field.parentCode : '',
          parentCondition: field.parentCondition ? field.parentCondition : '',
          componentUi: field.componentUI ? field.componentUI : '',
        };
        if (field.allowShare === 0 && this._currentRole === 'LGSP')
          delete this._detailInforData[code];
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

  formatTextArea(text: string) {
    return AutoFormProcess.formatTextArea(text);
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
    if (this._notShowingFields.includes(field?.toLowerCase())) return false;
    else return true;
  }

  getTitleMultipleCombobox(item) {
    const values = item.value;
    const valuesLength = values?.length;
    const result =
      valuesLength > 3
        ? `Có ${valuesLength} dữ liệu`
        : valuesLength > 0
        ? values.map((value) => '- ' + value).join('<br />')
        : 'Không có dữ liệu';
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

  //#endregion
}
