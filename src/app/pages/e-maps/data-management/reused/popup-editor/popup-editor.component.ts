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
import { ObjTypeModel } from '@app/shared/models/main.model';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { SelectboxTableComponent } from '../../shared/components/selectbox-table/selectbox-table.component';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';

@Component({
  selector: 'popup-editor',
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
export class PopupEditorComponent implements OnInit {
  //#region Input, Output

  @Input() position: string;
  @Input() listFieldType: ObjTypeModel[] = [];

  @Output() onClose = new EventEmitter<object>();
  @Output() onSubmit = new EventEmitter<object>();
  @Output() onSave = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent)
  confirmModalComponent: ConfirmModalComponent;
  @ViewChild(ConfirmInputModalComponent)
  confirmInputModalComponent: ConfirmInputModalComponent;
  @ViewChild(SelectboxTableComponent) _selectBoxTable: SelectboxTableComponent;

  //#endregion

  //#region Constant

  readonly POPUP_SIZE = PopupSize;

  //#endregion

  //#region Variable

  private _returnData: object;
  private _basicInforFields: string[] = PopupConfig.basicInforFields;
  // private _notShowingEditorFields: string[] =
  //   PopupConfig.notShowingEditorFields;
  private _notShowingEditorFields: string[] = [];
  private _isShowConfirmInputModal: boolean = false;

  enterpriseDpiData: EnterpriseDpiModel = new EnterpriseDpiModel();

  data: any;
  title: string = '';
  basicInforData: object;
  detailInforData: object;
  apiUrl: string = '';

  isShowBasicInfor: boolean = true;
  isShowDetailInfor: boolean = true;
  isMinimizePopup: boolean = false;
  popupSize: PopupSize = PopupSize.MD;

  isCreatePopup: boolean = false;
  isEnt: boolean = false;
  isShowLoading: boolean = false;
  layerFields: LayerFieldsModel[] = [];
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
  shapeType: string;

  appliedFields: string[] = [];
  selectedData: any;
  listStartPoint: any;
  listEndPoint: any;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _toastrService: ToastrService,
    private _mapService: MapService,
    private _pubSubService: PubSubService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSubmitCreate() {
    this.updateConnectionLineRequired();
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      Object.keys(this._returnData).forEach((key, index) => {
        this._returnData[key].value = this._returnData[key].value
          ? this._returnData[key].value
          : null;
      });

      if (this.selectedLayer.shapeType === DrawType.LineString) {
        this.detectStartPoint(this._returnData);
        this.detectEndPoint(this._returnData);
      }

      const startPointData = this._returnData?.['StartPoint'];
      const endPointData = this._returnData?.['EndPoint'];
      const electricPolesData = this._returnData?.['ElectricPoles'];
      if (startPointData && endPointData && electricPolesData) {
        // if (this._returnData["StartPointObjClass"].value == "SubstationElectric") {
        //   this._returnData["StartPoint"] = this._returnData["StartPointSub"];
        // } else if (this._returnData["StartPointObjClass"].value == "ElectricPole") {
        //   this._returnData["StartPoint"] = this._returnData["StartPointPole"];
        // }
        // if (this._returnData["EndPointObjClass"].value == "SubstationElectric") {
        //   this._returnData["EndPoint"] = this._returnData["EndPointSub"];
        // } else if (this._returnData["EndPointObjClass"].value == "ElectricPole") {
        //   this._returnData["EndPoint"] = this._returnData["EndPointPole"];
        // }

        const startPoint = startPointData.dropdownData?.filter(
          (x) => x.id == startPointData.value
        )?.[0];
        const startPointCoord = startPoint?.shapeCoords
          ?.split(',')
          ?.map(Number);

        const endPoint = endPointData.dropdownData?.filter(
          (x) => x.id == endPointData.value
        )[0];
        const endPointCoord = endPoint?.shapeCoords?.split(',')?.map(Number);

        this.selectedData = electricPolesData.value;
        let listPoles;
        if (this.selectedData) {
          listPoles = this.selectedData.sort((a, b) => a.seqNum > b.seqNum);
        }

        const coords = [];
        coords.push(startPointCoord);

        if (listPoles) {
          listPoles.forEach((element) => {
            const coordinates = element.electricPole.shape.coordinates;
            coords.push(coordinates);
          });
        }
        coords.push(endPointCoord);
        //edit coordinates
        if (this._returnData['Shape'])
          this._returnData['Shape'].value = {
            type: DrawType.LineString,
            coordinates: coords,
          };
        electricPolesData.value = listPoles;
      }

      this.onSubmit.emit(this._returnData);
    } else {
      this.isShowLoading = false;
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
    this.updateConnectionLineRequired();
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );

    if (requirementData.isValid) {
      Object.keys(editResult).forEach(function (key, index) {
        editResult[key].value = editResult[key].value
          ? editResult[key].value
          : null;
      });
      if (
        this.data.shape.type === DrawType.Point &&
        this.editedLongitude != this.data.shape.coordinates[0] &&
        this.editedLatitude != this.data.shape.coordinates[1]
      ) {
        const coord = [
          parseFloat(this.editedLongitude),
          parseFloat(this.editedLatitude),
        ];
        //edit coordinates
        editResult['shape'] = {
          value: {
            type: this.data.shape.type,
            coordinates: coord,
          },
        };
        const returnData = {
          data: editResult,
          id: this.data.id,
        };
        this.onSave.emit(returnData);
      } else if (this.data.shape.type === DrawType.LineString) {
        // Save
        this.detectStartPoint(editResult);
        this.detectEndPoint(editResult);

        // ConnectionLine coords
        const startPoint = editResult['StartPoint']?.dropdownData?.filter(
          (x) => x.id == editResult['StartPoint']?.value
        )[0];
        const startPointCoord = startPoint?.shapeCoords
          ?.split(',')
          ?.map(Number);

        const endPoint = editResult['EndPoint']?.dropdownData?.filter(
          (x) => x.id == editResult['EndPoint']?.value
        )[0];
        const endPointCoord = endPoint?.shapeCoords?.split(',')?.map(Number);

        const listPoles = this.data.electricPoles?.sort(
          (a, b) => a.seqNum > b.seqNum
        );
        const coords = [];
        coords.push(startPointCoord);
        listPoles?.forEach((element) => {
          const coordinates = element.electricPole?.shape?.coordinates;
          coords.push(coordinates);
        });
        coords.push(endPointCoord);
        //edit coordinates
        editResult['shape'] = {
          value: {
            type: this.data.shape?.type,
            coordinates: coords,
          },
        };
        editResult['ElectricPoles'].value = listPoles;
        const returnData = {
          data: editResult,
          id: this.data.id,
        };

        this.onSave.emit(returnData);
      } else {
        // edit Polygon or not change coordinates Point
        const returnData = {
          data: editResult,
          id: this.data.id,
        };
        this.onSave.emit(returnData);
      }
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
    this._getEnterpriseDpi(code);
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
        .replace('{code}', this.data.code);
      this.confirmModalComponent.open(this.data.code);
      this._isShowConfirmInputModal = false;
    }
  }

  handleToggleInfor($event) {
    const fieldType = $event as ObjTypeModel;
    fieldType.show = fieldType.show == '1' ? '0' : '1';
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

  handleClickButton($event) {
    let isOpen: boolean = false;
    this._selectBoxTable.apiUrl = $event.value.apiUrl;
    let data;
    if (this.isCreatePopup) {
      data = this._returnData['ElectricPoles']?.value
        ? this._returnData['ElectricPoles']?.value
        : [];
    } else {
      data = this.data.electricPoles;
    }

    this.updateConnectionLineRequired();
    let returnData2 = {
      StartPointPole: this._returnData['StartPointPole'],
      StartPointSub: this._returnData['StartPointSub'],
      EndPointPole: this._returnData['EndPointPole'],
      EndPointSub: this._returnData['EndPointSub'],
    };
    let requirementData = AutoFormProcess.checkDataRequirement(returnData2);
    if (requirementData.isValid) {
      let removeList: any[] = [];
      if (returnData2.StartPointPole.required != 0) {
        removeList.push(returnData2.StartPointPole.value);
      }
      if (returnData2.StartPointSub.required != 0) {
        removeList.push(returnData2.StartPointSub.value);
      }
      if (returnData2.EndPointPole.required != 0) {
        removeList.push(returnData2.EndPointPole.value);
      }
      if (returnData2.EndPointSub.required != 0) {
        removeList.push(returnData2.EndPointSub.value);
      }
      this._selectBoxTable.open(
        this.selectedLayer.code,
        'ITP_ElectricPole',
        data,
        removeList
      );
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastrService,
        this._translateService
      );
    }
  }

  handleUploadFile($event, target) {
    target.value = $event?.[0]?.downloadFileURI;
  }

  handleDeleteFile($event, target) {
    target.value = null;
  }

  //#endregion

  //#region Data

  private _getEnterpriseDpi(code: string) {
    this._mapService.getEnterpriseDpiByCode(code).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.enterpriseDpiData = result.data as EnterpriseDpiModel;
          if (this.enterpriseDpiData.id) this.syncData();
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
    this.layerFields = layerFields.filter(
      (objField) =>
        objField?.[
          this.isCreatePopup
            ? ObjectFieldShowType.Create
            : ObjectFieldShowType.Update
        ]
    );
    this.title = this.selectedLayer.name;
    this.data = data;

    this.filterNotInputFields();
    this.appliedFields = this.renderAppliedFields(this.layerFields);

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
    this.data = null;
    this.title = '';
    this.basicInforData = {};
    this.detailInforData = {};
    this._returnData = {};
  }

  setCoordinatesFeature(coordinates) {
    this.shapeType = undefined;
    this.editedLatitude = undefined;
    this.editedLongitude = undefined;

    if (!coordinates) return;

    const longitude = coordinates[0];
    const latitude = coordinates[1];
    if (!latitude || !longitude) return;

    this.editedLatitude = latitude;
    this.editedLongitude = longitude;
  }

  setCreateCoordinatesFeature(coordinates, shapeType) {
    this.shapeType = undefined;
    this.editedLatitude = undefined;
    this.editedLongitude = undefined;

    if (!coordinates || shapeType !== DrawType.Point) return;

    this.shapeType = shapeType;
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
    // if (this.selectedLayer.shapeType === 'Polygon') {
    //   this._notShowingEditorFields = PopupConfig.notShowingEditorFieldsPolygon;
    // }
    // if (this.selectedLayer.shapeType === 'Polygon') {
    //   this._notShowingEditorFields = PopupConfig.notShowingEditorFieldsPolygon;
    // }
    if (!this.isCreatePopup) {
      if (this.data.shape.type === DrawType.LineString) {
        if (
          this.data.startPointObjClass?.code?.includes('SubstationElectric')
        ) {
          this.data['startPointSub'] = this.data.startPoint;
        } else if (
          this.data.startPointObjClass?.code?.includes('ElectricPole')
        ) {
          this.data['startPointPole'] = this.data.startPoint;
        }

        if (this.data.endPointObjClass?.code?.includes('SubstationElectric')) {
          this.data['endPointSub'] = this.data.endPoint;
        } else if (this.data.endPointObjClass?.code?.includes('ElectricPole')) {
          this.data['endPointPole'] = this.data.endPoint;
        }
      }
    }
    this._returnData = AutoFormProcess.FormatToShowing(
      this.data,
      this.isCreatePopup,
      this.layerFields,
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

      const parentItem = this._returnData?.[parent];
      const parentValue = parentItem?.value;
      const fullValue = parentItem?.dropdownData?.find(
        (item) => item.id === parentValue
      );
      const isValid = checkValueArr?.some(
        (val) => fullValue?.code === val || parentValue === val
      );
      return isValid;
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

    const apiUrl = item.value?.apiUrl;
    if (!apiUrl) return apiUrl;

    const parentCmbUI = item?.value?.parentCmbUI as {
      code: string;
      queryParam: string;
    };
    if (!parentCmbUI.code || !parentCmbUI.queryParam) return apiUrl;

    const parentComponent = this._returnData[parentCmbUI.code];
    if (!parentComponent) return apiUrl;

    const finalUrl =
      typeof parentComponent.value === 'string'
        ? apiUrl.replace(`{${parentCmbUI.queryParam}}`, parentComponent.value)
        : apiUrl;
    const currentUrl = item?.value?.currentUrl;
    item.value.previousUrl = currentUrl;
    item.value.currentUrl = finalUrl;

    if (finalUrl !== currentUrl) {
      item.value.value = undefined;
      item.value.object = undefined;
      item.value.objects = undefined;
      setTimeout(() => {
        this._pubSubService.onSelectSelectboxPub(this.getFullModifyData());
      }, 0);
    }

    return finalUrl;
  }

  activeComponent(item: any) {
    const parentCode = item.value.parentCode as string;
    const parentCondition = item.value.parentCondition as string[];
    if (!parentCode || !parentCondition) return true;

    const parentObjCode = this._returnData?.[parentCode]?.object?.code;
    return parentCondition.includes(parentObjCode);
  }

  checkNotSharingFieldByObjType(fieldType: ObjTypeModel) {
    const listFieldGroupByFieldType = this.layerFields
      ?.filter((field) => field?.fieldType?.code === fieldType?.code)
      ?.map((field) => field?.code?.toLowerCase());
    const result = Basic.sortObjectByArray(
      this._returnData,
      listFieldGroupByFieldType
    );

    return result;
  }

  hasValueByFieldType(fieldType) {
    const result = Object.keys(fieldType)?.length > 0;
    return result;
  }

  isValid() {
    const objClassCode = this.selectedLayer.code;
    const isActiveForLDG = this._basicService.isActiveForLDG();
    const listValidObjClass = ['IndustrialCluster', 'Market', 'PetrolStation'];
    const result = isActiveForLDG && listValidObjClass.includes(objClassCode);
    return result;
  }

  submitSelect(data) {
    if (this.isCreatePopup) {
      this._returnData['ElectricPoles'].value = data;
    } else {
      this.data.electricPoles = data;
    }
  }

  updateConnectionLineRequired() {
    if (this.selectedLayer.shapeType !== DrawType.LineString) return;

    this._returnData['Shape'].required = 0;
    if (
      this._returnData['StartPointObjClass']?.value?.includes(
        'SubstationElectric'
      )
    ) {
      this._returnData['StartPointPole'].required = 0;
      this._returnData['StartPoint'] = this._returnData['StartPointSub'];
    } else if (
      this._returnData['StartPointObjClass']?.value?.includes('ElectricPole')
    ) {
      this._returnData['StartPointSub'].required = 0;
      this._returnData['StartPoint'] = this._returnData['StartPointPole'];
    }
    if (
      this._returnData['EndPointObjClass']?.value?.includes(
        'SubstationElectric'
      )
    ) {
      this._returnData['EndPointPole'].required = 0;
      this._returnData['EndPoint'] = this._returnData['EndPointSub'];
    } else if (
      this._returnData['EndPointObjClass']?.value?.includes('ElectricPole')
    ) {
      this._returnData['EndPointSub'].required = 0;
      this._returnData['EndPoint'] = this._returnData['EndPointPole'];
    }
  }

  onSelect($event, item) {
    const valueField = item?.value?.valueField;
    item.value.object = $event;
    item.value.value = $event
      ? $event?.[valueField] ?? $event.id ?? $event.Id
      : $event;
  }

  onChangeSelectbox() {
    this._pubSubService.onSelectSelectboxPub(this.getFullModifyData());
  }

  getFullModifyData() {
    return { ...this.basicInforData, ...this.detailInforData };
  }

  detectStartPoint(editResult: any) {
    const startPointObjClass = editResult['StartPointObjClass'];
    const startPointObjClassDropdownData = startPointObjClass?.dropdownData;
    const startPointObjClassValue = startPointObjClass?.value;
    const startPointObjClassCode = startPointObjClassDropdownData?.find(
      (item) => item.id === startPointObjClassValue
    )?.code;
    if (startPointObjClassCode?.includes('SubstationElectric')) {
      editResult['StartPoint'] = editResult['StartPointSub'];
    } else if (startPointObjClassCode?.includes('ElectricPole')) {
      editResult['StartPoint'] = editResult['StartPointPole'];
    }
  }

  detectEndPoint(editResult: any) {
    const endPointObjClass = editResult['EndPointObjClass'];
    const endPointObjClassDropdownData = endPointObjClass?.dropdownData;
    const endPointObjClassValue = endPointObjClass?.value;
    const endPointObjClassCode = endPointObjClassDropdownData?.find(
      (item) => item.id === endPointObjClassValue
    )?.code;
    if (endPointObjClassCode?.includes('SubstationElectric')) {
      editResult['EndPoint'] = editResult['EndPointSub'];
    } else if (endPointObjClassCode?.includes('ElectricPole')) {
      editResult['EndPoint'] = editResult['EndPointPole'];
    }
  }

  //#endregion
}
