import { Component, OnInit, Output, Input, EventEmitter, ViewChild } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListModel } from '@shared/models/layerlist.model';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerFieldsModel, LayerEditorModel, EnterpriseDpiModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { MapService } from '@core/map/services/map.service';
import { AuthService } from '@core/services/auth/auth.service';
import { ConfirmInputModalComponent } from '@app/reused/confirm-input-modal/confirm-input-modal.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { AutoFormRegex } from '@core/lib/auto-form-regex';

@Component({
  selector: 'popup-editor',
  templateUrl: './popup-editor.component.html',
  styleUrls: ['./popup-editor.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateY(-100%)' }),
        animate('200ms ease-in', style({ transform: 'translateY(0%)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(-100%)' }))
      ])
    ])
  ]
})
export class PopupEditorComponent implements OnInit {
  /****************************************
   **Component hiển thị giao diện popup****
   **chỉnh sửa + thêm mới các lớp dữ liệu**
   ****************************************/
  _data: any;
  _title: string = "";
  _layerData: LayerEditorModel;
  _returnData: object;
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingEditorFields: string[] = PopupConfig.notShowingEditorFields;
  _basicInforData: object;
  _detailInforData: object;

  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;
  _popupSize: string = 'md';

  _isCreatePopup: boolean = false;
  _isEnt: boolean = false;
  _isShowLoading: boolean = false;
  layerFields: LayerFieldsModel[] = [];
  listLayers: LayerListModel[] = [];
  selectedLayer: LayerListModel;

  type: string = "update";
  title: string = "popup-editor-sync_enterprise_DPI";
  updateContent: string = "popup-editor-sync_enterprise_DPI_confirm";
  createContent: string = "popup-editor-sync_enterprise_DPI_confirm_input";
  _isShowConfirmInputModal: boolean = false;
  @ViewChild(ConfirmModalComponent) _confirmSync: ConfirmModalComponent;
  @ViewChild(ConfirmInputModalComponent) _confirmInputSync: ConfirmInputModalComponent;
  enterpriseDpiData: EnterpriseDpiModel = new EnterpriseDpiModel;

  @Input() position: string;  
  @Input() set inputListLayers(v : LayerListModel[]) {
    this.listLayers = v;
  }

  @Output() onClose = new EventEmitter<object>();
  @Output() onSubmit = new EventEmitter<object>();
  @Output() onSave = new EventEmitter<object>();

  //  @ViewChild(PopupEditorExtendComponent) popupExtend;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  defaultTypes = ["string", "double", "int", "ObjType", "ArrayObjType"];
  editedLongitude: string = "";
  editedLatitude: string = "";

  appliedFields: string[] = [];

  constructor(private authService: AuthService, public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService,
    private toast: ToastrService, private mapService: MapService) {
  }

  ngOnInit(): void {
    this.getListObjClasses()
  }

  //#region Main Fn

  getListObjClasses() {
    // this.layerListService.getList("").subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.listLayers = result.data as LayerListModel[];
    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.toast.error(error.message);
    // })
  }

  getSelectedLayerToEdit(code: string, subCode: string): LayerListModel {
    for (let item of this.listLayers) {
      if (subCode) {
        if (item.code === code && item.subCode === subCode) return item;
      } else {
        if (item.code === code) return item
      }
    }
  }

  submitCreate() {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      this.onSubmit.emit(this._returnData);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  saveUpdate() {
    this._isShowLoading = true;
    let editResult = { ...this._basicInforData, ...this._detailInforData };
    editResult["appliedFields"] = this.appliedFields;
    //delete fields code when update
    //fix edit code fix html & ts
    //--------- delete editResult["Code"]; 
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);

    if (requirementData.isValid) {
      Object.keys(editResult).map(function (key, index) {
        editResult[key].value = editResult[key].value ? editResult[key].value : null;
      });
      if (this._data.shape.type === "Point" && this.editedLongitude != this._data.shape.coordinates[0] && this.editedLatitude != this._data.shape.coordinates[1]) {
        let coord = [parseFloat(this.editedLongitude), parseFloat(this.editedLatitude)];
        //edit coordinates
        editResult['shape'] = {
          type: this._data.shape.type,
          coordinates: coord
        }
        //auto gen district & ward
        let geom = this.mapService.getGeometryFromCoordinates(coord);
        this.mapService.spatialQueryGetWardDistrict(geom, (e) => {
          editResult = { ...editResult, ...e };
          let returnData = {
            data: editResult,
            id: this._data.id
          }
          this.onSave.emit(returnData);
        })
      } else { // edit Polygon or not change coordinates Point
        let returnData = {
          data: editResult,
          id: this._data.id
        }
        this.onSave.emit(returnData);
      }
      this._isShowLoading = false;
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this._isShowLoading = false;
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  checkType(value) {
    return typeof value;
  }

  isValidCoordinates(value: string) {
    if (isNaN(+value)) return false;
    else return true;
  }

  checkDisabledSaveUpdateBtn(lon: string, lat: string) {
    if (this.selectedLayer.shapeType === "Polygon") {
      return false
    } else {
      if (lon && lat && this.isValidCoordinates(lon) && this.isValidCoordinates(lat)) {
        return false;
      } else return true;
    }
  }

  originalOrder() {
    return 0;
  }

  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1
    } else {
      return -1
    }
  }

  renderAppliedFields(objFields: LayerFieldsModel[]) {
    let applyFields = [];
    for (let field of objFields) {
      if (field.required != 1 && field.required != 3 && field.code != "Ward" && field.code != "District") applyFields.push(field.code);
    }
    return applyFields;
  }
  //#endregion

  //#region Animation Layout
  open(layerEditor: LayerEditorModel, size: string, data?: object) {
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;
    this.resetPopup();
    this._popupSize = size;

    if (data) this._isCreatePopup = false;
    else this._isCreatePopup = true;

    this._layerData = layerEditor;
    this._title = this._layerData.name;
    this._data = data;
    this.selectedLayer = this.getSelectedLayerToEdit(this._layerData.code, this._layerData.subCode);
    let isEnt = Basic.checkValidJSONString(this.selectedLayer.extra) ? JSON.parse(this.selectedLayer.extra) : { isEnt: false };
    this._isEnt = typeof isEnt.isEnt === "boolean" ? isEnt.isEnt : false;
    // //edit coordinates
    // if (this._data) {
    //   this.editedLatitude = this._data.shape.coordinates[1];
    //   this.editedLongitude = this._data.shape.coordinates[0];
    //   if (this._data.shape.type == "Point"){
    //     this.mapService.dragPoint(this._data.shape, this.selectedLayer.iconUrl ,(e) => {
    //       this.editedLongitude = e[0];
    //       this.editedLatitude = e[1];
    //     });
    //   }
    // }

    this.getLayerFields(this._layerData.code, this._layerData.subCode)
  }

  setCoordinatesFeature(coordinates) {
    if (!coordinates) return;
    
    const longitude = coordinates[0];
    const latitude = coordinates[1];
    if (!latitude || !longitude) return;

    this.editedLatitude = latitude;
    this.editedLongitude = longitude;
  }

  close() {
    // this.mapService.removeDragGraphic();
    this.isHiddenPopup = true;
    this.resetPopup();
    this.onClose.emit();
  }

  closeAndRemoveGraphic() {
    // this.mapService.removeDragGraphic();
    this.isHiddenPopup = true;
    this.resetPopup();
    this.onClose.emit();
  }

  toggleBasicInfor() {
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor() {
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }

  togglePopupMinimize() {
    this._isMinimizePopup = !this._isMinimizePopup;
  }

  togglePopupSize(size: string) {
    this._popupSize = size;
  }

  headerClick() {
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }
  //#endregion

  //#region Generate Input
  getLayerFields(layerCode, layerSubCode) {
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.layerFields = result.data as LayerFieldsModel[];
        this.filterNotInputFields();
        this.appliedFields = this.renderAppliedFields(this.layerFields);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  checkConstraintFieldByAnother(parent: string, condition: string): boolean {
    if (!parent) return true;
    else {
      let checkValueArr = []
      if (Basic.checkValidJSONString(condition)) checkValueArr = JSON.parse(condition);
      if (!checkValueArr.length) return true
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

  resetPopup() {
    this._data = null;
    this._title = "";
    this._basicInforData = {};
    this._detailInforData = {};
    this._returnData = {};
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this._data, this._isCreatePopup, this.layerFields, this._notShowingEditorFields);
    this._basicInforData = Basic.sortObjectByArray(this._returnData, this._basicInforFields);
    this._detailInforData = Basic.diffenceBetweenObjects(this._returnData, this._basicInforData);
  }
  //#endregion

  //#region Sync Data
  syncDataFromEnterpriseDPI() {
    let code = this._basicInforData["Code"].value;
    if (this._isCreatePopup && !code) {
      this._confirmInputSync.open("");
      this._isShowConfirmInputModal = true;
    }
    if (this._isCreatePopup && code) {
      this.updateContent = this.translate.instant("popup-editor-sync_enterprise_DPI_confirm").replace("{code}", code);
      this._confirmSync.open(code);
      this._isShowConfirmInputModal = false;
    }
    if (!this._isCreatePopup) {
      this.updateContent = this.translate.instant("popup-editor-sync_enterprise_DPI_confirm").replace("{code}", this._data.code);
      this._confirmSync.open(this._data.code);
      this._isShowConfirmInputModal = false;
    };
  }

  submitSync($event) {
    let code = "";
    if (this._isShowConfirmInputModal) code = $event.inputValue;
    else code = $event;
    this.getEnterpriseDpi(code);
    this.closeModal();
  }

  getEnterpriseDpi(code: string) {
    this.mapService.getEnterpriseDpiByCode(code).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.enterpriseDpiData = result.data as EnterpriseDpiModel;
        if (this.enterpriseDpiData.id) this.syncData();
        else this.toast.error(this.translate.instant("popup-editor-sync_enterprise_DPI_not_found"));
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  syncData() {
    for (const [key, value] of Object.entries(this._basicInforData)) {
      Object.keys(this.enterpriseDpiData).map(function (keyObj, index) {
        if (key.toLowerCase() === keyObj.toLowerCase()) value.value = this.enterpriseDpiData[keyObj];
        if (key.toLowerCase() === keyObj.toLowerCase() && keyObj.toLowerCase() === "economicsectors") {
          let ecoSecs = [];
          for (let item of this.enterpriseDpiData[keyObj]) {
            ecoSecs.push(item.code)
          }
          ecoSecs = ecoSecs.filter(function (item, pos) {
            return ecoSecs.indexOf(item) == pos;
          })
          value.value = ecoSecs;
        }
      }.bind(this));
    }
    for (const [key, value] of Object.entries(this._detailInforData)) {
      Object.keys(this.enterpriseDpiData).map(function (keyObj, index) {
        if (key.toLowerCase() === keyObj.toLowerCase() && typeof this.enterpriseDpiData[keyObj] === "string") value.value = this.enterpriseDpiData[keyObj];
        if (key.toLowerCase() === keyObj.toLowerCase() && typeof this.enterpriseDpiData[keyObj] === "object") {
          if (this.enterpriseDpiData[keyObj].code) value.value = this.enterpriseDpiData[keyObj].code;
        }
      }.bind(this));
    }
    this.toast.success(this.translate.instant("popup-editor-sync_enterprise_DPI_success"));
  }

  closeModal() {
    if (this._isShowConfirmInputModal) this._confirmInputSync.close();
    else this._confirmSync.close();
  }
  //#endregion

  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  //#endregion
}
