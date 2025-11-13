import {
  Component,
  OnInit,
  Output,
  Input,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListModel } from '@shared/models/layerlist.model';
import {
  LayerFieldsModel,
  EnterpriseDpiModel,
} from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AuthService } from '@core/services/auth/auth.service';
import { ConfirmInputModalComponent } from '@app/reused/confirm-input-modal/confirm-input-modal.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { MapService } from '@app/core/map/services/map.service';
import { PopupSize } from '../../shared/configs/popup-size.config';
import { DrawType } from '@app/core/map/enums/drawType';
import { environment } from '@env/environment';
import { BasicService } from '@app/core/services/basic/basic.service';
import { AutoFormProcessDynamic } from '@app/core/lib/auto-form-process-dynamic';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'popup-editor-dynamic',
  templateUrl: './popup-editor.component.html',
  styleUrls: ['./popup-editor.component.scss'],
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
})
export class PopupEditorDynamicComponent implements OnInit {
  //#region Input, Output

  @Input() position: string;

  @Output() onClose = new EventEmitter<object>();
  @Output() onSubmit = new EventEmitter<object>();
  @Output() onSave = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent)
  confirmModalComponent: ConfirmModalComponent;
  @ViewChild(ConfirmInputModalComponent)
  confirmInputModalComponent: ConfirmInputModalComponent;

  //#endregion

  //#region Constant

  readonly POPUP_SIZE = {
    MD: PopupSize.MD,
    LG: PopupSize.LG,
  };

  //#endregion

  //#region Variable

  private _returnData: object;
  private _basicInforFields: string[] = PopupConfig.basicInforFields;
  private _notShowingEditorFields: string[] =
    PopupConfig.notShowingEditorFields;
  private _isShowConfirmInputModal: boolean = false;

  enterpriseDpiData: EnterpriseDpiModel = new EnterpriseDpiModel();

  showingData: any;
  title: string = '';
  basicInforData: object;
  detailInforData: object;

  isShowBasicInfor: boolean = true;
  isShowDetailInfor: boolean = true;
  isMinimizePopup: boolean = false;
  popupSize: PopupSize = PopupSize.MD;

  isCreatePopup: boolean = false;
  isEnt: boolean = false;
  isShowLoading: boolean = false;
  listObjField: LayerFieldsModel[] = [];
  selectedLayer: LayerListModel;

  type: string = 'update';
  modalTitle: string = 'popup-editor-sync_enterprise_DPI';
  updateContent: string = 'popup-editor-sync_enterprise_DPI_confirm';
  createContent: string = 'popup-editor-sync_enterprise_DPI_confirm_input';

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  isHiddenPopup: boolean = true;
  defaultTypes = ['string', 'double', 'int', 'ObjType', 'ArrayObjType'];
  editedLongitude: string = '';
  editedLatitude: string = '';

  appliedFields: string[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _translateService: TranslateService,
    private _toastrService: ToastrService,
    private _mapService: MapService,
    private _basicService: BasicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSubmitCreate() {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      Object.keys(this._returnData).forEach((key, index) => {
        this._returnData[key].value = this._returnData[key].value
          ? this._returnData[key].value
          : null;
      });

      this.onSubmit.emit(this._returnData);
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastrService,
        this._translateService
      );
    }
  }

  handleSubmitUpdate() {
    this.isShowLoading = true;
    const editResult = { ...this.basicInforData, ...this.detailInforData };
    editResult['appliedFields'] = this.appliedFields;
    //delete fields code when update
    //fix edit code fix html & ts
    //--------- delete editResult["Code"];
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );

    if (requirementData.isValid) {
      Object.keys(editResult).forEach(function (key, index) {
        editResult[key].value = editResult[key].value
          ? editResult[key].value
          : null;
      });

      if (this.selectedLayer.type === ModelType.Dynamic) {
        const shape = this.showingData?.Shape;
        const shapeType = shape?.startsWith('POINT(')
          ? DrawType.Point
          : shape?.startsWith('POLYGON(')
          ? DrawType.Polygon
          : shape?.startsWith('LINESTRING(')
          ? DrawType.LineString
          : '';
        const geoValue = this._basicService.getDynamicArrayGeoValue(shape);
        const lat = geoValue?.[0];
        const long = geoValue?.[1];

        if (
          shapeType === DrawType.Point &&
          this.editedLongitude != long &&
          this.editedLatitude != lat
        ) {
          const coord = [
            parseFloat(this.editedLongitude),
            parseFloat(this.editedLatitude),
          ];
          //edit coordinates
          editResult['Shape'] = `POINT(${coord.join(' ')})`;
        }
      } else {
        const shapeType = this.showingData?.shape?.type;
        const long = this.showingData?.shape?.coordinates?.[0];
        const lat = this.showingData?.shape?.coordinates?.[1];

        if (
          shapeType?.toLowerCase() === 'point' &&
          this.editedLongitude != long &&
          this.editedLatitude != lat
        ) {
          const coord = [
            parseFloat(this.editedLongitude),
            parseFloat(this.editedLatitude),
          ];
          //edit coordinates
          editResult['shape'] = {
            type: this.showingData.shape.type,
            coordinates: coord,
          };
        }
      }

      const returnData = {
        data: editResult,
        id: this.showingData?.id ?? this.showingData?.Id,
      };
      this.onSave.emit(returnData);

      this.isShowLoading = false;
    } else {
      this.isShowLoading = false;
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastrService,
        this._translateService
      );
    }
  }

  handleSubmitSync($event) {
    let code = '';
    if (this._isShowConfirmInputModal) code = $event.inputValue;
    else code = $event;
    this.getEnterpriseDpi(code);
    this.closeModal();
  }

  handleSyncDataFromEnterpriseDPI() {
    let code = this.basicInforData['Code'].value;
    if (this.isCreatePopup && !code) {
      this.confirmInputModalComponent.open('');
      this._isShowConfirmInputModal = true;
    }
    if (this.isCreatePopup && code) {
      this.updateContent = this._translateService
        .instant('popup-editor-sync_enterprise_DPI_confirm')
        .replace('{code}', code);
      this.confirmModalComponent.open(code);
      this._isShowConfirmInputModal = false;
    }
    if (!this.isCreatePopup) {
      this.updateContent = this._translateService
        .instant('popup-editor-sync_enterprise_DPI_confirm')
        .replace('{code}', this.showingData.code);
      this.confirmModalComponent.open(this.showingData.code);
      this._isShowConfirmInputModal = false;
    }
  }

  handleToggleBasicInfor() {
    this.isShowBasicInfor = !this.isShowBasicInfor;
  }

  handleToggleDetailInfor() {
    this.isShowDetailInfor = !this.isShowDetailInfor;
  }

  handleTogglePopupMinimize() {
    this.isMinimizePopup = !this.isMinimizePopup;
  }

  handleTogglePopupSize($event) {
    const size = $event as PopupSize;
    this.popupSize = size;
  }

  handleHeaderClick() {
    if (this.isMinimizePopup) this.isMinimizePopup = !this.isMinimizePopup;
  }

  handleUploadFile($event, target) {
    target.value = $event?.[0]?.downloadFileURI;
  }

  handleDeleteFile($event, target) {
    target.value = null;
  }

  onSelect($event, item) {
    const valueField = item?.value?.valueField;
    item.value.object = $event;
    item.value.value = $event
      ? $event?.[valueField] ?? $event.code ?? $event.Code
      : $event;
  }

  //#endregion

  //#region Data

  getEnterpriseDpi(code: string) {
    this._mapService.getEnterpriseDpiByCode(code).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.enterpriseDpiData = result.data as EnterpriseDpiModel;
          if (this.enterpriseDpiData.id) this.syncData();
          else
            this._toastrService.error(
              this._translateService.instant(
                'popup-editor-sync_enterprise_DPI_not_found'
              )
            );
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
    layerEditor: LayerListModel,
    layerFields: LayerFieldsModel[],
    size: PopupSize,
    data?: object
  ) {
    this.resetPopup();
    this.isHiddenPopup = false;
    this.isMinimizePopup = false;
    this.popupSize = size;
    this.isCreatePopup = !data;

    this.selectedLayer = layerEditor;
    this.listObjField = layerFields;
    this.title = this.selectedLayer.name;
    this.showingData = data;

    this.formatObjectData();
    this.filterNotInputFields();
    this.appliedFields = this.renderAppliedFields(this.listObjField);

    const isEnt = Basic.checkValidJSONString(this.selectedLayer.extra)
      ? JSON.parse(this.selectedLayer.extra)
      : { isEnt: false };
    this.isEnt = typeof isEnt.isEnt === 'boolean' ? isEnt.isEnt : false;
  }

  close() {
    this.isHiddenPopup = true;
    this.resetPopup();
    this.onClose.emit();
  }

  resetPopup() {
    this.showingData = null;
    this.title = '';
    this.basicInforData = {};
    this.detailInforData = {};
    this._returnData = {};
  }

  setCoordinatesFeature(coordinates) {
    if (!coordinates) return;

    const longitude = coordinates[0];
    const latitude = coordinates[1];
    if (!latitude || !longitude) return;

    this.editedLatitude = latitude;
    this.editedLongitude = longitude;
  }

  renderAppliedFields(objFields: LayerFieldsModel[]) {
    let applyFields = [];
    for (let field of objFields) {
      if (
        field.required != 1 &&
        field.required != 3 &&
        field.code != 'Ward' &&
        field.code != 'District'
      )
        applyFields.push(field.code);
    }
    return applyFields;
  }

  filterNotInputFields() {
    if (
      this.selectedLayer.shapeType === DrawType.Point ||
      this.selectedLayer.shapeType === DrawType.Polygon
    ) {
      this._notShowingEditorFields = PopupConfig.notShowingEditorFieldsPolygon;
    }
    this._returnData =
      this.selectedLayer.type === ModelType.Dynamic
        ? AutoFormProcessDynamic.FormatToShowing(
            this.showingData,
            this.isCreatePopup,
            this.listObjField as any,
            this._notShowingEditorFields
          )
        : AutoFormProcess.FormatToShowing(
            this.showingData,
            this.isCreatePopup,
            this.listObjField,
            this._notShowingEditorFields
          );
    this.basicInforData = Basic.sortObjectByArray(
      this._returnData,
      this._basicInforFields
    );
    this.detailInforData = Basic.diffenceBetweenObjects(
      this._returnData,
      this.basicInforData
    );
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
          if (this._returnData[parent].value === val) {
            bool = true;
            break;
          }
        }
        return bool;
      }
    }
  }

  closeModal() {
    if (this._isShowConfirmInputModal) this.confirmInputModalComponent.close();
    else this.confirmModalComponent.close();
  }

  syncData() {
    for (const [key, value] of Object.entries(this.basicInforData)) {
      Object.keys(this.enterpriseDpiData).forEach(
        function (keyObj, index) {
          if (key.toLowerCase() === keyObj.toLowerCase())
            value.value = this.enterpriseDpiData[keyObj];
          if (
            key.toLowerCase() === keyObj.toLowerCase() &&
            keyObj.toLowerCase() === 'economicsectors'
          ) {
            let ecoSecs = [];
            for (let item of this.enterpriseDpiData[keyObj]) {
              ecoSecs.push(item.code);
            }
            ecoSecs = ecoSecs.filter(function (item, pos) {
              return ecoSecs.indexOf(item) == pos;
            });
            value.value = ecoSecs;
          }
        }.bind(this)
      );
    }
    for (const [key, value] of Object.entries(this.detailInforData)) {
      Object.keys(this.enterpriseDpiData).forEach(
        function (keyObj, index) {
          if (
            key.toLowerCase() === keyObj.toLowerCase() &&
            typeof this.enterpriseDpiData[keyObj] === 'string'
          )
            value.value = this.enterpriseDpiData[keyObj];
          if (
            key.toLowerCase() === keyObj.toLowerCase() &&
            typeof this.enterpriseDpiData[keyObj] === 'object'
          ) {
            if (this.enterpriseDpiData[keyObj].code)
              value.value = this.enterpriseDpiData[keyObj].code;
          }
        }.bind(this)
      );
    }
    this._toastrService.success(
      this._translateService.instant('popup-editor-sync_enterprise_DPI_success')
    );
  }

  checkType(value) {
    return typeof value;
  }

  isValidCoordinates(value: string) {
    if (isNaN(+value)) return false;
    else return true;
  }

  checkDisabledSaveUpdateBtn(lon: string, lat: string) {
    if (
      this.selectedLayer.shapeType === DrawType.Polygon ||
      this.selectedLayer.shapeType === DrawType.LineString
    ) {
      return false;
    } else {
      if (
        lon &&
        lat &&
        this.isValidCoordinates(lon) &&
        this.isValidCoordinates(lat)
      ) {
        return false;
      } else return true;
    }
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

  getApiUrlComponent(item) {
    if (item?.key?.toLowerCase() === 'ward') {
      const districtField = this.basicInforData['District'];
      const wardField = this.basicInforData['Ward'];
      if (!districtField || !wardField) return;
      return wardField.apiUrl.replace('{districtCode}', districtField.value);
    }
    if (item?.key?.toLowerCase() === 'district') {
      const districtField = this.basicInforData['District'];
      if (!districtField) return;
      return districtField.apiUrl.replace(
        '{provinceCode}',
        environment.PROVINCE_CODE
      );
    }
    return item.value.apiUrl;
  }

  formatObjectData() {
    if (this.selectedLayer.type === ModelType.Dynamic && !this.showingData)
      return;
    this._basicService.convertViewDataToEditData(
      this.showingData,
      this.listObjField
    );
  }

  isPoint(data) {
    const shape =
      this.selectedLayer.type === ModelType.Dynamic ? data?.Shape : data?.shape;
    const shapeType =
      this.selectedLayer.type === ModelType.Dynamic
        ? shape?.startsWith('POINT(')
          ? DrawType.Point
          : ''
        : shape?.type;
    const result = shapeType === DrawType.Point;
    return result;
  }

  //#endregion
}
