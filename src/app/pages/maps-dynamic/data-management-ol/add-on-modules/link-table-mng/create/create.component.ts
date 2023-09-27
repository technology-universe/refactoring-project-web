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
import {
  ApiReturnModel,
  ShapeModel,
  MapClickedModel,
} from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { Basic } from '@app/core/lib/basic';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { AutoFormProcessDynamic } from '@app/core/lib/auto-form-process-dynamic';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';

@Component({
  selector: 'action-link-table',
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

  private _notShowingFieldCreate: string[] = [
    'id',
    'createdat',
    'code',
    'businesscode',
    'updatedat',
    'statusupdat',
    'shape',
    'district',
    'ward',
    'objectid',
    'typecode',
    'censorshipstatus',
  ];
  private _notShowingFieldUpdate: string[] = [
    'id',
    'createdat',
    'code',
    'businesscode',
    'updatedat',
    'statusupdat',
    'shape',
    'district',
    'ward',
    'objectid',
    'typecode',
  ];
  private _notShowingField: string[] = [];

  // scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  childData: ChildTableModel = new ChildTableModel();
  childLayer: LayerListModel = new LayerListModel();
  childFields: LayerFieldsModel[] = [];
  parentCode: string = '';
  parentBusinessCode: string = '';
  //  "censorshipstatus","status",
  showingData: any;
  parentLayer: LayerListModel = new LayerListModel();
  updateDataId: string = '';

  isCollapsed: boolean = true;
  censorshipStatusSub: string = 'CensorshipStatus';
  censorshipStatusCodeSub: string = 'CensorshipStatusCode';
  isCensor: boolean = false;
  // refuseReason:string = '';

  actionType: string = 'create';
  isCreateModal: boolean = true;
  isShowLoading: boolean = false;
  isShowMap: boolean = false;
  isShowFillingInput: boolean = false;
  mapShape: ShapeModel = new ShapeModel();

  parent: any;
  coords: string = '';
  fillingInputShape: ShapeModel = new ShapeModel();
  mapClickedShape: ShapeModel = new ShapeModel();
  mapClicked: MapClickedModel = new MapClickedModel();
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
    if (!this.size) this.size = 'xl'; //size: sm, md, lg, xl
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
    if (
      this._returnData[this.censorshipStatusSub] &&
      this._returnData[this.censorshipStatusSub].value == '2'
    ) {
      this.isCollapsed = false;
      // this.refuseReason = '';
    } else {
      this.isCollapsed = true;
    }
  }

  handleSubmit() {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = !this._basicService.isActiveForDynamic()
        ? AutoFormProcess.ProcessingDataToObject(this._returnData)
        : AutoFormProcessDynamic.ProcessingDataToObject(this._returnData);
      data['Code'] = this.parentCode;
      if (this.parentBusinessCode)
        data['BusinessCode'] = this.parentBusinessCode;
      if (this.coords) {
        let lnglatArr = this.coords.split(',');
        if (
          this.isCreateModal ||
          (!this.isCreateModal &&
            ((this.mapShape?.coordinates &&
              parseFloat(lnglatArr[0]) != this.mapShape?.coordinates[0] &&
              parseFloat(lnglatArr[1]) != this.mapShape?.coordinates[1]) ||
              !this.mapShape?.coordinates))
        ) {
          data['Shape'] = {
            type: 'Point',
            coordinates: [parseFloat(lnglatArr[0]), parseFloat(lnglatArr[1])],
          };
          data['District'] = {
            code:
              this.mapClicked.district && this.mapClicked.district.code
                ? this.mapClicked.district.code
                : null,
          };
          data['Ward'] = {
            code:
              this.mapClicked.ward && this.mapClicked.ward.code
                ? this.mapClicked.ward.code
                : null,
          };
        }
      }

      if (this.isCreateModal) {
        if (!this._basicService.isActiveForDynamic()) {
          data[this.censorshipStatusCodeSub] = '1';
        } else {
          data[this.censorshipStatusSub] = {
            code: '1',
          };
        }
        this._create(data);
      } else {
        if (data['Year'] && data['Year'] == this.showingData.year) {
          delete data['Year'];
        }
        if (
          !this._basicService.isActiveForDynamic() &&
          data[this.censorshipStatusSub]
        ) {
          data[this.censorshipStatusCodeSub] =
            data[this.censorshipStatusSub].code;
          // if(data[this.censorshipStatusSub].code == '2' && this.refuseReason){
          //   data['RefuseReason'] = this.refuseReason;
          // }
        }
        this._update(this.updateDataId, data);
      }
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  handleMapClicked($event: MapClickedModel) {
    this.mapClickedShape = $event.shape;
    this.mapClicked = $event;
    setTimeout(() => {
      this.coords =
        this.mapClickedShape.coordinates[0] +
        ',' +
        this.mapClickedShape.coordinates[1];
      this.isShowFillingInput = false;
    });
  }

  handleToggleFillingInput() {
    this.isShowFillingInput = !this.isShowFillingInput;
  }

  handleFillingInput($event) {
    this.fillingInputShape = new ShapeModel();
    this.fillingInputShape.coordinates = $event;
    this.fillingInputShape.type = DrawType.Point;
    // this.mapClickedShape = $event.shape;
    // this.mapClicked = $event;
    // this.coords = this.mapClickedShape.coordinates[0] + "," + this.mapClickedShape.coordinates[1];
    // this.pubSubService.onFillingCoordinates(this.mapClickedShape);
  }

  //#endregion

  //#region Data

  private _getCurrentObjClass(layerCode, layerSubCode) {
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
        this._FUNC_MODULE_CODE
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

  private _getLayerFields(layerCode, layerSubCode) {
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
        isView
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.childFields = result.data as LayerFieldsModel[];
            this.formatObjectData();
            for (let field of this.childFields) {
              if (
                field.code.toLowerCase() == 'censorshipstatus' &&
                !this.isCreateModal
              ) {
                this.isCensor = true;
                if (
                  this.showingData[
                    !this._basicService.isActiveForDynamic()
                      ? Basic.lowercaseFirstLetter(field.code)
                      : field.code
                  ].code == '2'
                ) {
                  this.isCollapsed = false;
                }
                // this.refuseReason = this.showingData['refuseReason'] ? this.showingData['refuseReason'] : '';
              }
              if (field.code.toLowerCase() === 'shape') {
                this.isShowMap = true;
              }
              if (
                field.code.toLowerCase() == 'incidenttype' ||
                field.code.toLowerCase() == 'incidentdate'
              ) {
                // required update
                field.required = 1;
              }
            }

            if (this.isShowMap) {
              if (this.isCreateModal) this.mapShape = new ShapeModel();
              else {
                this.mapShape = this.showingData
                  ? this.showingData.shape
                  : new ShapeModel();
                if (this.mapShape?.coordinates)
                  this.coords =
                    this.mapShape?.coordinates[0] +
                    ',' +
                    this.mapShape?.coordinates[1];
              }
            }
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
    if (this.parentLayer.subCode) data['TypeCode'] = this.parentLayer.subCode;

    const objClassCode = this.childData?.code ?? '';
    const objClassSubCode = this.childData?.subCode ?? '';

    this._dynamicByAreaService
      .createObject(objClassCode, objClassSubCode, this._FUNC_MODULE_CODE, data)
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
    if (this.parentLayer.subCode) data['TypeCode'] = this.parentLayer.subCode;

    const objClassCode = this.childData?.code ?? '';
    const objClassSubCode = this.childData?.subCode ?? '';

    this._dynamicByAreaService
      .updateObject(
        id,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        data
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

  //#endregion

  //#region Method

  open(
    data: ChildTableModel,
    actionType: string,
    actionData: any,
    parent: any
  ) {
    this.parent = parent;

    const parentCode = parent.parentData?.code ?? parent.parentData?.Code;
    const parentBusinessCode =
      parent.parentData?.businessCode ?? parent.parentData?.businessCode;
    const parentLayer = parent.parentLayer;

    //reset data
    this.childData = new ChildTableModel();
    this.childLayer = new LayerListModel();
    this.childFields = [];
    this.mapShape = new ShapeModel();
    this.coords = '';
    this.isShowMap = false;
    this.isCollapsed = true;
    this.showingData = actionData;
    this.childData = data;
    this.actionType = actionType;
    this.parentCode = parentCode;
    this.parentBusinessCode = parentBusinessCode;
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
    if (actionType == 'create') {
      this.isCreateModal = true;
      this._notShowingField = this._notShowingFieldCreate;
      this.showingData = null;
    }
    if (actionType == 'update') {
      this._notShowingField = this._notShowingFieldUpdate;
      this.isCreateModal = false;
      if (this.showingData)
        this.updateDataId = this.showingData?.id ?? this.showingData?.Id;
    }
    this._getCurrentObjClass(this.childData.code, this.childData.subCode);
    this._getLayerFields(this.childData.code, this.childData.subCode);
  }

  filterNotInputFields() {
    this._returnData = !this._basicService.isActiveForDynamic()
      ? AutoFormProcess.FormatToShowing(
          this.showingData,
          this.isCreateModal,
          this.childFields,
          this._notShowingField
        )
      : AutoFormProcessDynamic.FormatToShowing(
          this.showingData,
          this.isCreateModal,
          this.childFields as any,
          this._notShowingField
        );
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

  formatObjectData() {
    if (this._basicService.isActiveForDynamic() && !this.showingData) return;
    this._basicService.convertViewDataToEditData(
      this.showingData,
      this.childFields
    );
  }

  //#endregion
}
