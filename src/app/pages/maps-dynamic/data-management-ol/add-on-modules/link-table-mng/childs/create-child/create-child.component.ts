import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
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
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { ChemistryService } from '@app/pages/category/shared/services/chemistry.service';
import { ChemistryModel } from '@app/pages/category/shared/models/category.model';
import { ConfirmInputModalComponent } from '@reused/confirm-input-modal/confirm-input-modal.component';
import { Basic } from '@app/core/lib/basic';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'action-child-modal',
  templateUrl: './create-child.component.html',
  styleUrls: ['./create-child.component.scss'],
})
export class CreateChildComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableChildMngModal') modal: any;
  @ViewChild(ConfirmInputModalComponent) _syncModal: ConfirmInputModalComponent;

  @Input() centerPage: boolean;
  @Input() size: string;

  @Output() onActionSuccess = new EventEmitter<object>();

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDL;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  childData: ChildTableModel = new ChildTableModel();
  childLayer: LayerListModel = new LayerListModel();
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = [];

  showingData: any;
  updateDataId: string = '';

  grandData: any;

  actionType: string = 'create';
  isCreateModal: boolean = true;
  isShowLoading: boolean = false;

  _returnData: object = {};

  parentKeyValue: KeyValueModel = new KeyValueModel();
  childObjClassCode: string = '';

  isSyncData: boolean = false;
  syncTitle: string = 'map-sync_data_cas-title';
  syncContent: string = 'map-sync_data_cas-content';
  syncType: string = 'update';

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _chemistryService: ChemistryService,
    private _dynamicByAreaService: DynamicByAreaService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  //#endregion

  //#region Event

  handleClose($event) {
    this.close();
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleSubmitSync($event) {
    const cas = $event.inputValue;
    if (!cas) return;

    this._sync(cas);
  }

  //#endregion

  //#region Data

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
            this.openModal();
            this.filterNotInputFields();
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

  private _create(data) {
    const objClassCode = this.childObjClassCode ?? '';
    const objClassSubCode = '';
    const modelType = this.childLayer.type;

    this._dynamicByAreaService
      .createObject(
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        data,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_create_success')
            );
            this.onActionSuccess.emit();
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

  private _update(id: string, data) {
    const objClassCode = this.childObjClassCode ?? '';
    const objClassSubCode = '';
    const modelType = this.childLayer.type;

    this._dynamicByAreaService
      .updateObject(
        id,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        data,
        modelType
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_update_success')
            );
            this.onActionSuccess.emit();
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

  private _sync(cas) {
    this._chemistryService.getByCAS(cas).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ChemistryModel;
          this.resetAndSyncData(data);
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

  open(
    childObjClassCode: string,
    parentKeyValue: KeyValueModel,
    grandData: any,
    actionType: string,
    actionData: any
  ) {
    //reset data
    this.childData = new ChildTableModel();
    this.childLayer = new LayerListModel();
    this.childFields = [];
    this.childObjClassCode = '';
    this.notShowingFields = [
      'id',
      'createdat',
      'code',
      'updatedat',
      'statusupdat',
      'shape',
      'objectid',
    ];
    this.isSyncData = false;
    //set data
    this.showingData = actionData;
    this.grandData = grandData;
    this.parentKeyValue = parentKeyValue;
    this.notShowingFields.push(this.parentKeyValue.key.toLowerCase()); //hide Key fields when update/create
    this.childObjClassCode = childObjClassCode;
    if (this.childObjClassCode === 'ChemicalDanger') this.isSyncData = true;
    this.actionType = actionType;
    this.checkActionType(this.actionType);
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

  openModal() {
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
  }

  close() {
    this.modalReference.close();
  }

  checkActionType(actionType) {
    if (actionType == 'create') {
      this.isCreateModal = true;
      this.showingData = null;
    }

    if (actionType == 'update') {
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData.id;
    }
    const modelType = this.childLayer.type;
    this._getCurrentObjClass(this.childObjClassCode, '', modelType);
    this._getLayerFields(this.childObjClassCode, '', modelType);
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreateModal,
      this.childFields,
      this.notShowingFields
    );
  }

  submit() {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data[this.parentKeyValue.key] = this.parentKeyValue.value;
      data['code'] = this.grandData.code;
      if (this.isCreateModal) this._create(data);
      else this._update(this.updateDataId, data);
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  validate(
    type: string,
    value,
    maxSize: number,
    minSize: number,
    maxValue: string,
    minValue: string
  ) {
    return AutoFormRegex.AutoValidate(
      type,
      value,
      maxSize,
      minSize,
      maxValue,
      minValue
    );
  }

  // Chemical Danger - Sync By CAS Code
  openSyncDataByCAS() {
    this._syncModal.open(null);
  }

  resetAndSyncData(data: ChemistryModel) {
    let i = 1;
    for (const [key, value] of Object.entries(this._returnData)) {
      this._returnData[key].value = null;
      i++;
      if (i == Object.keys(this._returnData).length) this.syncData(data);
    }
  }

  syncData(data: ChemistryModel) {
    for (const [key, value] of Object.entries(data)) {
      if (this._returnData[Basic.uppercaseFirstLetter(key)]) {
        this._returnData[Basic.uppercaseFirstLetter(key)].value = value;
      }
    }
    this._syncModal.close();
    this._toastrService.success(
      this._translateService.instant('global_sync_data-success')
    );
  }

  //#endregion
}
