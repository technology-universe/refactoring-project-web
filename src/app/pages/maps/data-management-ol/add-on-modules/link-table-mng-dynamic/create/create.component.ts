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
} from '@shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { AutoFormProcessDynamic } from '@app/core/lib/auto-form-process-dynamic';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'create-modal',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string;

  @Output() onActionSuccess = new EventEmitter<object>();

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDL;

  //#endregion

  //#region Variable

  closeResult: string;
  modalReference: NgbModalRef;

  childLayer: LayerListModel = new LayerListModel();
  childFields: LayerFieldsModel[] = [];
  parentCode: string = '';
  showingData: any;
  parentLayer: LayerListModel = new LayerListModel();
  updateDataId: string = '';

  actionType: string = 'create';
  isCreateModal: boolean = true;
  parent: any;
  _returnData: object = {};

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _basicService: BasicService,
    private _dynamicByAreaService: DynamicByAreaService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = ModalSize.XL;
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleSubmit() {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcessDynamic.ProcessingDataToObject(
        this._returnData
      );

      const items = Object.entries(this._returnData);
      for (const item of items) {
        const key = item[0];
        const value = item[1];
        const type = value?.type;
        const val = value?.value;
        if (['GeoPoint', 'GeoPolygon'].includes(type)) {
          const geoValue = this._basicService.getDynamicStringGeoValue(
            val?.coordinates,
            type
          );
          data[key] = geoValue;
        }
      }

      data[this.parent.parentLayer.code + 'Id'] = this.parent.parentData.id;
      data[this.parent.parentLayer.code + 'Code'] = this.parent.parentData.code;

      if (this.isCreateModal) {
        this._create(data);
      } else {
        this._update(this.updateDataId, data);
      }
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastrService,
        this._translateService
      );
    }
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
          if (result.code === 0) {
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
          if (result.code === 0) {
            this.childFields = result.data as LayerFieldsModel[];
            this.childFields = this.childFields.filter(
              (field) =>
                field?.[
                  this.isCreateModal
                    ? ObjectFieldShowType.Create
                    : ObjectFieldShowType.Update
                ]
            );
            this.formatObjectData();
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
    const objClassCode = this.childLayer?.code ?? '';
    const objClassSubCode = this.childLayer?.subCode ?? '';
    const modelType = this.childLayer?.type;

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
          if (result.code === 0) {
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
    const objClassCode = this.childLayer?.code ?? '';
    const objClassSubCode = this.childLayer?.subCode ?? '';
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
          if (result.code === 0) {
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

  //#endregion

  //#region Method

  open(childLayer: LayerListModel, actionType: string, data: any, parent: any) {
    this.parent = parent;

    const parentCode = parent.parentData?.code;
    const parentLayer = parent.parentLayer;

    //reset data
    this.childLayer = childLayer;
    this.childFields = [];
    this.showingData = data;
    this.actionType = actionType;
    this.parentCode = parentCode;
    this.parentLayer = parentLayer;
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
    if (actionType === 'create') {
      this.isCreateModal = true;
      this.showingData = null;
    }
    if (actionType === 'update') {
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData?.id;
    }
    this._getCurrentObjClass(
      this.childLayer.code,
      this.childLayer.subCode,
      this.childLayer.type
    );
    this._getLayerFields(
      this.childLayer.code,
      this.childLayer.subCode,
      this.childLayer.type
    );
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreateModal,
      this.childFields as any,
      []
    );
  }

  formatObjectData() {
    if (!this.showingData) return;
    this._basicService.convertViewDataToEditData(
      this.showingData,
      this.childFields
    );
  }

  //#endregion
}
