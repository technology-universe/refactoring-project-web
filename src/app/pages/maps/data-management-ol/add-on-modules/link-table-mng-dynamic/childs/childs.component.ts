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
import { ApiReturnModel, KeyValueModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { CreateChildComponent } from './create-child/create-child.component';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { DecimalPipe } from '@angular/common';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'childs-modal',
  templateUrl: './childs.component.html',
  styleUrls: ['./childs.component.scss'],
  providers: [DecimalPipe],
})
export class ChildsComponent implements OnInit {
  //#region Input, Output

  @ViewChild('linkTableChildMngModal') modal: any;
  @ViewChild(CreateChildComponent) _actionModal: CreateChildComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  @Input() centerPage: boolean;
  @Input() size: string;

  @Output() onLoadData = new EventEmitter<object>();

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
  //data of layers doit
  grandData: any;
  grandLayer: LayerListModel = new LayerListModel();
  //link table data
  parentKeyValue: KeyValueModel = new KeyValueModel();
  parentTableModel: ChildTableModel = new ChildTableModel();
  //child of link table
  childLayer: LayerListModel = new LayerListModel();
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = [
    'id',
    'createdat',
    'updatedat',
    'statusupdat',
    'shape',
    'district',
    'ward',
    'objectid',
  ];

  childObjClassCode: string = '';

  showingData: any = [];
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';

  isShowLoading: boolean = false;

  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _userPermService: UserPermissionService,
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
    this._loadData(
      this.grandData.code,
      this.parentKeyValue.value,
      this.searchKey,
      this.childLayer.type
    );
  }

  handleOpenCreateModal() {
    this._actionModal.open(
      this.childObjClassCode,
      this.parentKeyValue,
      this.grandData,
      'create',
      null
    );
  }

  handleOpenUpdateModal(data) {
    this._actionModal.open(
      this.childObjClassCode,
      this.parentKeyValue,
      this.grandData,
      'update',
      data
    );
  }

  handleOpenDeleteModal(data) {
    this._deleteModal.open(data.id);
  }

  handleActionSuccess() {
    this._loadData(
      this.grandData.code,
      this.parentKeyValue.value,
      this.searchKey,
      this.childLayer.type
    );
    this.onLoadData.emit();
  }

  submitDelete($event) {
    const id = $event;
    if (!id) return;

    this._deleteData(id);
  }

  //#endregion

  //#region Data

  private _getLayerFields(layerCode, layerSubCode, modelType: ModelType) {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = layerCode ?? '';
    const objClassSubCode = layerSubCode ?? '';
    const enable = 'true';
    const isView = false;

    this._dynamicByAreaService
      .getListObjectField(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        enable,
        isView,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.childFields = result.data as LayerFieldsModel[];
            for (let field of this.childFields) {
              if (
                this.notShowingFields.includes(field.code.toLowerCase()) ||
                !field.componentUI
              )
                this.childFields = Basic.removeObj(this.childFields, field);
            }
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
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
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  private _loadData(
    parentCode: string,
    tradeCode: string,
    searchKey: string,
    modelType: ModelType
  ) {
    this.isShowLoading = true;

    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = this.childObjClassCode ?? '';
    const objClassSubCode = '';
    const parentObjClassCode = parentCode ?? '';

    this._dynamicByAreaService
      .getObjectGroupByParentObjectClassCode(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        searchKey,
        parentObjClassCode,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          this.isShowLoading = false;
          if (result.code == 0) {
            this.showingData = result.data;
          } else if (result.code == 4) {
            this.showingData = [];
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this.isShowLoading = false;
          this._toastService.error(error.message);
        }
      );
  }

  private _deleteData(id) {
    const objClassCode = this.childObjClassCode ?? '';
    const objClassSubCode = '';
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
            this._toastService.success(
              this._translateService.instant('global_delete_success')
            );
            this._deleteModal.close();
            this.handleActionSuccess();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  open(
    childObjClassCode: string,
    parentTableModel: ChildTableModel,
    parentKeyValue: KeyValueModel,
    grandData: any,
    grandLayer: LayerListModel
  ) {
    this.showingData = [];
    this.searchKey = '';
    this.childFields = [];
    this.childObjClassCode = '';
    this.grandLayer = new LayerListModel();
    this.grandData = null;
    this.parentTableModel = new ChildTableModel();
    this.parentKeyValue = new KeyValueModel();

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
    //binding data
    this.grandData = grandData;
    this.grandLayer = grandLayer;
    this.parentTableModel = parentTableModel;
    this.childObjClassCode = childObjClassCode;
    this.parentKeyValue = parentKeyValue;
    const modelType = this.childLayer.type;
    this._loadData(
      this.grandData.code,
      this.parentKeyValue.value,
      this.searchKey,
      modelType
    );
    this._getLayerFields(this.childObjClassCode, '', modelType);
    this._getCurrentObjClass(this.childObjClassCode, '', modelType);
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

  returnFieldData(objField: LayerFieldsModel, data) {
    let returnData;
    let returnVal = '';
    for (const [key, value] of Object.entries(data)) {
      if (key.toLowerCase() === objField.code.toLowerCase()) returnData = value;
    }
    if (returnData) {
      let checkTypeReturnString = [
        'string',
        'double',
        'int',
        'number',
        'float',
      ];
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

  //#endregion
}
