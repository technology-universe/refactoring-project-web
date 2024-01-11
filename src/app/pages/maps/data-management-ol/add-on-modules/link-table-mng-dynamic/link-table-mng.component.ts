import {
  Component,
  OnInit,
  Input,
  ViewChild,
  Output,
  EventEmitter,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import {
  LayerFieldsModel,
  LayerListModel,
  ChildTableModel,
} from '@shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import {
  ApiReturnModel,
  KeyValueModel,
  ShapeModel,
} from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { CreateComponent } from './create/create.component';
import { MapModalComponent } from './tools/map-modal/map-modal.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { ImportExcelComponent } from './tools/import-excel/import-excel.component';
import { DetailModalComponent } from './tools/detail-modal/detail-modal.component';
import { ChildsComponent } from './childs/childs.component';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { ReportConfirmService } from '@app/pages/report-form/shared/services/report-confirm.service';
import { RefuseModalComponent } from './refuse-modal/refuse-modal.component';
import { DecimalPipe } from '@angular/common';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'link-table-mng-dynamic',
  templateUrl: './link-table-mng.component.html',
  styleUrls: ['./link-table-mng.component.scss'],
  providers: [DecimalPipe],
})
export class LinkTableMngComponent implements OnInit {
  //#region Input, Output

  @ViewChild('linkTableMngModal') modal: any;
  @ViewChild(CreateComponent) _createModal: CreateComponent;
  @ViewChild(MapModalComponent) _mapModal: MapModalComponent;
  @ViewChild(ChildsComponent) _childsMngModal: ChildsComponent;
  @ViewChild(ImportExcelComponent) _importExcelModal: ImportExcelComponent;
  @ViewChild(DetailModalComponent) _detailModal: DetailModalComponent;
  @ViewChild(ConfirmModalComponent) _actionModal: ConfirmModalComponent;
  @ViewChild(RefuseModalComponent) refuseModal: RefuseModalComponent;

  @Input() centerPage: boolean;
  @Input() size: string;

  @Output() onActionLinkTable = new EventEmitter<object>();

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDL;

  //#endregion

  //#region Variable

  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';
  modalType: string = 'delete';

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;

  parentData: any;
  parentFieldIdName: any;
  parentFieldCodeName: any;
  parentId: any;
  parentCode: any;
  usedCode: string = '';

  childData: ChildTableModel = new ChildTableModel();
  childLayer: LayerListModel = new LayerListModel();
  childFields: any[] = [];
  notShowingFields: string[] = [];

  parentLayer: LayerListModel = new LayerListModel();
  showingData: any[] = [];
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';

  isShowLoading: boolean = false;
  isShowMap: boolean = false;
  refuseReason: string = '';
  censorshipStatusSub: string = 'CensorshipStatus';
  statusSub: string = 'Status';

  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  //#endregion

  //#region Constructor

  constructor(
    private _reportConfirmService: ReportConfirmService,
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _mapService: MapOLService,
    private _userPermService: UserPermissionService,
    private _basicService: BasicService,
    private _dynamicByAreaService: DynamicByAreaService,
    private _decimalPipe: DecimalPipe
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData(this.childData.code, this.usedCode, this.searchKey);
  }

  handleOpenRefuseConfirmModal($event) {
    this.title = 'enterprise-report-form-reject-title';
    this.subTitle = $event.refuseReason
      ? 'enterprise-report-form-reject-subtitle'
      : 'enterprise-report-form-reject-noreason-subtitle';
    this.modalType = 'update';
    this.refuseReason = $event.refuseReason;
    let data = {
      id: $event.id,
      type: 'reject',
    };
    this._actionModal.open(data);
  }

  handleOpenCreateModal() {
    const parent = {
      parentData: this.parentData,
      parentLayer: this.parentLayer,
    };
    this._createModal.open(this.childData, 'create', null, parent);
  }

  handleOpenUpdateModal(data) {
    const parent = {
      parentData: this.parentData,
      parentLayer: this.parentLayer,
    };
    this._createModal.open(this.childData, 'update', data, parent);
  }

  handleOpenDeleteModal(data) {
    this.title = 'global_delete_title';
    this.subTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    let datadel = {
      id: data.id ?? data.Id,
      type: 'delete',
    };
    this._actionModal.open(datadel);
  }

  handleActionSuccess() {
    this._loadData(this.childData.code, this.usedCode, this.searchKey);
    this.onActionLinkTable.emit();
  }

  handleSubmit($event) {
    if ($event.type == 'delete') {
      this._delete($event.id);
    } else if ($event.type == 'reject') {
      this._reject($event.id);
    }
  }

  handleViewMap(data) {
    const parent = {
      parentData: this.parentData,
      parentLayer: this.parentLayer,
    };
    const coordinate = this._basicService.getDynamicArrayGeoValue(data.Shape);
    const shape = new ShapeModel();
    shape.coordinates = coordinate;
    shape.type = data.Shape.startsWith('POINT') ? 'GeoPoint' : 'GeoPolygon';
    this._mapModal.open(shape, this.childData, data, parent);
  }

  handleViewChild(childObjClassCode: string, data: any) {
    let parentKeyValue = new KeyValueModel();
    if (childObjClassCode == 'ChemicalDanger')
      parentKeyValue = {
        key: 'tradeCode',
        value: data.tradeCode,
      };
    if (childObjClassCode == 'IndustrialClusterEntLog')
      parentKeyValue = {
        key: 'entCode',
        value: data.entCode,
      };
    this._childsMngModal.open(
      childObjClassCode,
      this.childData,
      parentKeyValue,
      this.parentData,
      this.parentLayer
    );
  }

  handleRedirectToAttachFile(objClassCode, baseEnt) {
    // const businessCode = this._data.businessCode ? this._data.businessCode : this._data.code;
    const businessCode = baseEnt.taxCode;
    // const url = `/digitized-records/detail?page=1&sortOrder=asc&sortBy=id&searchKey=&typeCode=file&businessCode=${businessCode}`;
    const url = `/digitized-records?docPage=1&sortOrder=asc&sortBy=id&businessCode=${businessCode}&objClassCode=${objClassCode}`;
    window.open(url, '_blank');
  }

  handleAccept($event) {
    const post = $event;
    if (!post?.id) return;
    const data = {
      ListId: [post.id],
      Status: 1,
    };
    this._accept(data);
  }

  handleReject($event) {
    const post = $event;
    if (!post?.id) return;
    this.refuseModal.open(post.id);
  }

  //#region Import Excel && View Detail only for Chemical Detail
  handleOpenImportExcelModal() {
    this._importExcelModal.open(this.childData, this.parentLayer);
  }

  handleOpenDetailModal() {
    this._detailModal.open(this.childData, this.parentData);
  }
  //#endregion

  //#endregion

  //#region Data

  private _getLayerFields(layerCode, layerSubCode, modelType: ModelType) {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = layerCode ?? '';
    const objClassSubCode = layerSubCode ?? '';
    const enable = 'true';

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
            this.childFields = result.data;
            // this.customChildField();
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

  private _getCurrentObjClass(layerCode, layerSubCode, modelType: ModelType) {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = layerCode ?? '';
    const objClassSubCode = layerSubCode ?? '';

    this._dynamicByAreaService
      .getListObjectClass(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as LayerListModel[];
            for (let oc of data) {
              if (oc.code.toLowerCase() === layerCode.toLowerCase()) {
                this.childLayer = oc;
                break;
              }
            }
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

  private _loadData(childCode, parentCode, searchKey) {
    this.isShowLoading = true;
    if (this.parentLayer.subCode)
      childCode = childCode + '/' + this.parentLayer.subCode;

    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = childCode ?? '';
    const objClassSubCode = '';
    const parentObjClassCode = parentCode ?? '';
    const parentParameter = {
      [this.parentFieldIdName]: this.parentId,
      [this.parentFieldCodeName]: this.parentCode,
    };

    // this._dynamicByAreaService
    //   .getObjectGroupByParentObjectClassCode(
    //     sortBy,
    //     sortOrder,
    //     objClassCode,
    //     objClassSubCode,
    //     this._FUNC_MODULE_CODE,
    //     searchKey,
    //     parentObjClassCode
    //   )
    this._dynamicByAreaService
      .getListObject(
        sortBy,
        sortOrder,
        objClassCode,
        '',
        this._FUNC_MODULE_CODE,
        this.searchKey,
        parentParameter
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          this.isShowLoading = false;
          if (result.code == 0) {
            this.showingData = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this.isShowLoading = false;
          this._toastrService.error(error.message);
        }
      );
  }

  private _accept(data) {
    this._reportConfirmService
      .updateListStatusReportConfirm(
        this.childData.code,
        this.childData.subCode,
        data
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant(
                'enterprise-report-form-accept-success'
              )
            );
            this._loadData(this.childData.code, this.usedCode, this.searchKey);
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

  private _reject(id: string) {
    let data = {
      ListId: [id],
      Status: 2,
      RefuseReason: this.refuseReason,
    };
    this._reportConfirmService
      .updateListStatusReportConfirm(
        this.childData.code,
        this.childData.subCode,
        data
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant(
                'enterprise-report-form-accept-success'
              )
            );
            this._loadData(this.childData.code, this.usedCode, this.searchKey);
            this._actionModal.close();
            this.refuseModal.close();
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

  private _delete(id: string) {
    const objClassCode = this.childData.code ?? '';
    const objClassSubCode = this.parentLayer.subCode ?? '';
    const modelType = this.childLayer.type;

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
              this._translateService.instant('global_delete_success')
            );
            this._loadData(this.childData.code, this.usedCode, this.searchKey);
            this._actionModal.close();
            this.onActionLinkTable.emit();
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

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  open(data: ChildTableModel, parentData: any, parentLayer: LayerListModel) {
    this.childData = new ChildTableModel();
    this.childLayer = new LayerListModel();
    this.isShowMap = false;
    this.childFields = [];
    this.parentData = null;
    this.showingData = [];
    this.searchKey = '';
    this.page = 1;
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
    this.parentData = parentData;
    this.parentFieldIdName = data?.parentObjClassCode + 'Id';
    this.parentFieldCodeName = data?.parentObjClassCode + 'Code';
    this.parentId = parentData?.Id;
    this.parentCode = parentData?.Code;
    this.parentLayer = parentLayer;
    this.childData = data;
    if (this.parentData.businessCode)
      this.usedCode = this.parentData.businessCode;
    else this.usedCode = this.parentData.code ?? this.parentData.Code;
    this._loadData(this.childData.code, this.usedCode, this.searchKey);
    this._getCurrentObjClass(
      this.childData.code,
      this.childData.subCode,
      this.childLayer.type
    );
    this._getLayerFields(
      this.childData.code,
      this.childData.subCode,
      this.childLayer.type
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
  }

  customChildField() {
    for (let field of this.childFields) {
      if (field.code.toLowerCase() === 'shape') this.isShowMap = true;
      if (
        this.notShowingFields.includes(field.code.toLowerCase()) ||
        (this.childLayer.type === ModelType.Static && !field.componentUI)
      )
        this.childFields = Basic.removeObj(this.childFields, field);
    }
  }

  returnFieldData(objField: LayerFieldsModel, data) {
    let returnData;
    let returnVal = '';
    for (const [key, value] of Object.entries(data)) {
      if (key.toLowerCase() === objField.code.toLowerCase()) returnData = value;
    }
    if (returnData) {
      // let checkTypeReturnString = ["string", "double", "int", "number", "float"];
      if (['string'].includes(objField.dataType)) returnVal = returnData;
      if (['double', 'int', 'number', 'float'].includes(objField.dataType))
        returnVal = this._decimalPipe.transform(returnData, '1.0-10');
      if (objField.componentUI == 'TextArea')
        returnVal = AutoFormProcess.formatTextArea(returnData);
      if (objField.componentUI == 'Combobox(SingleChoice)')
        returnVal = returnData.name;
      if (objField.componentUI == 'Combobox(MultiChoice)') {
        if (returnData && returnData.length > 0) {
          returnVal = '';
          for (let data of returnData) {
            if (returnVal == '') returnVal = returnVal.concat(data.name);
            else returnVal = returnVal.concat('<br>' + data.name);
          }
        }
      }
      if (objField.dataType === 'Date')
        returnVal = Basic.formatDate(returnData);
      if (objField.dataType === 'DateTime')
        returnVal = Basic.formatDateTime(returnData);
      if (returnVal) return returnVal;
      else return null;
    } else {
      return null;
    }
  }

  returnStatus(code: any, data: any) {
    const fieldCode =
      this.childLayer.type === ModelType.Static
        ? Basic.lowercaseFirstLetter(code)
        : this.censorshipStatusSub;
    if (data[fieldCode]) {
      data['statusUI'] = JSON.parse(
        data?.[fieldCode]?.styleUI ?? data?.[fieldCode]?.StyleUI
      );
      return data['statusUI'];
    }
    return '';
  }

  checkStatus(data: any) {
    const code =
      this.childLayer.type === ModelType.Static
        ? data?.[Basic.lowercaseFirstLetter(this.censorshipStatusSub)]?.code
        : data?.[this.censorshipStatusSub + 'Code'];
    return code == '0';
  }

  //#endregion
}
