import { Component, OnInit, Output, Input, ViewChild, EventEmitter, OnChanges, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerFieldsModel, LayerEditorModel, EnterpriseDpiModel, LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { MapService } from '../../shared/services/map.service';
import { ShapeModel } from '@shared/models/global.model';
import { PopupConfig } from '../../reused/popup-data/poup-data.config';
import { AutoFormDataModel } from "@reused/shared/models/popup.model";
import { PopupExtendComponent } from '../popup-data/popup-extend/popup-extend.component';
import { MapServiceOL } from '@app/core/map-ol/services/map.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ConfirmInputModalComponent } from '@app/reused/confirm-input-modal/confirm-input-modal.component';
import { PopupSize } from '@app/pages/maps/data-management-ol/shared/configs/popup-size.config';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';

@Component({
    selector: 'zoning-popup-editor',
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

    //#region Input, Output
  
    @Input() position: string;
  
    @Output() onClose = new EventEmitter<object>();
    @Output() onSubmit = new EventEmitter<object>();
    @Output() onSave = new EventEmitter<object>();
  
    @ViewChild(ConfirmModalComponent) confirmModalComponent: ConfirmModalComponent;
    @ViewChild(ConfirmInputModalComponent) confirmInputModalComponent: ConfirmInputModalComponent;
  
    //#endregion
  
    //#region Constant
  
    readonly POPUP_SIZE = {
      MD: PopupSize.MD,
      LG: PopupSize.LG,
    }
  
    //#endregion
  
    //#region Variable
    
    private _returnData: object;
    private _basicInforFields: string[] = PopupConfig.basicInforFields;
    private _notShowingEditorFields: string[] = PopupConfig.notShowingEditorFields;
    private _isShowConfirmInputModal: boolean = false;
    
    enterpriseDpiData: EnterpriseDpiModel = new EnterpriseDpiModel;
  
    data: any;
    title: string = "";
    basicInforData: object;
    detailInforData: object;
  
    isShowBasicInfor: boolean = true;
    isShowDetailInfor: boolean = true;
    isMinimizePopup: boolean = false;
    popupSize: PopupSize = PopupSize.MD;
  
    isCreatePopup: boolean = false;
    isEnt: boolean = false;
    isShowLoading: boolean = false;
    layerFields: LayerFieldsModel[] = [];
    selectedLayer: LayerListModel;
  
    type: string = "update";
    modalTitle: string = "popup-editor-sync_enterprise_DPI";
    updateContent: string = "popup-editor-sync_enterprise_DPI_confirm";
    createContent: string = "popup-editor-sync_enterprise_DPI_confirm_input";
  
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    content: string = "";
    isHiddenPopup: boolean = true;
    defaultTypes = ["string", "double", "int", "ObjType", "ArrayObjType"];
    editedLongitude: string = "";
    editedLatitude: string = "";
  
    appliedFields: string[] = [];
  
    //#endregion
  
    //#region Constructor
  
    constructor(
      private authService: AuthService,
      public translate: TranslateService,
      private toast: ToastrService,
      private mapOLService: MapServiceOL
    ) {
    }
  
    //#endregion
  
    //#region Lifecycle Hook
  
    ngOnInit(): void {}
  
    //#endregion
  
    //#region Event
  
    handleSubmitCreate() {
      const requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
      if (requirementData.isValid) {
        this.onSubmit.emit(this._returnData);
      } else {
        const fields = requirementData.invalidFields.join(", ");
        this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
      }
    }
  
    handleSubmitUpdate() {
      this.isShowLoading = true;
      const editResult = { ...this.basicInforData, ...this.detailInforData };
      editResult["appliedFields"] = this.appliedFields;
      //delete fields code when update
      //fix edit code fix html & ts
      //--------- delete editResult["Code"]; 
      const requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
  
      if (requirementData.isValid) {
        Object.keys(editResult).map(function (key, index) {
          editResult[key].value = editResult[key].value ? editResult[key].value : null;
        });
        if (this.data.shape.type === "Point" && this.editedLongitude != this.data.shape.coordinates[0] && this.editedLatitude != this.data.shape.coordinates[1]) {
          const coord = [parseFloat(this.editedLongitude), parseFloat(this.editedLatitude)];
          //edit coordinates
          editResult['shape'] = {
            type: this.data.shape.type,
            coordinates: coord
          }
          const returnData = {
            data: editResult,
            id: this.data.id
          }
          this.onSave.emit(returnData);
        } else { // edit Polygon or not change coordinates Point
          const returnData = {
            data: editResult,
            id: this.data.id
          }
          this.onSave.emit(returnData);
        }
        this.isShowLoading = false;
      } else {
        const fields = requirementData.invalidFields.join(", ");
        this.isShowLoading = false;
        this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
      }
    }
  
    handleSubmitSync($event) {
      let code = "";
      if (this._isShowConfirmInputModal) code = $event.inputValue;
      else code = $event;
      this.getEnterpriseDpi(code);
      this.closeModal();
    }
    
    handleSyncDataFromEnterpriseDPI() {
      let code = this.basicInforData["Code"].value;
      if (this.isCreatePopup && !code) {
        this.confirmInputModalComponent.open("");
        this._isShowConfirmInputModal = true;
      }
      if (this.isCreatePopup && code) {
        this.updateContent = this.translate.instant("popup-editor-sync_enterprise_DPI_confirm").replace("{code}", code);
        this.confirmModalComponent.open(code);
        this._isShowConfirmInputModal = false;
      }
      if (!this.isCreatePopup) {
        this.updateContent = this.translate.instant("popup-editor-sync_enterprise_DPI_confirm").replace("{code}", this.data.code);
        this.confirmModalComponent.open(this.data.code);
        this._isShowConfirmInputModal = false;
      };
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
  
    //#endregion
  
    //#region Data
  
    getEnterpriseDpi(code: string) {
      this.mapOLService.getEnterpriseDpiByCode(code).subscribe(rs => {
        const result = rs as ApiReturnModel;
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
  
    //#endregion
  
    //#region Method
    
    open(layerEditor: LayerListModel, layerFields: LayerFieldsModel[], size: PopupSize, data?: object) {
      this.resetPopup();
      this.isHiddenPopup = false;
      this.isMinimizePopup = false;
      this.popupSize = size;
      this.isCreatePopup = !data;
  
      this.selectedLayer = layerEditor;
      this.layerFields = layerFields;
      this.title = this.selectedLayer.name;
      this.data = data;
         
      this.filterNotInputFields();
      this.appliedFields = this.renderAppliedFields(this.layerFields);
  
      const isEnt = Basic.checkValidJSONString(this.selectedLayer.extra) ? JSON.parse(this.selectedLayer.extra) : { isEnt: false };
      this.isEnt = typeof isEnt.isEnt === "boolean" ? isEnt.isEnt : false;
    }
  
    close() {
      this.isHiddenPopup = true;
      this.resetPopup();
      this.onClose.emit();
    }
  
    resetPopup() {
      this.data = null;
      this.title = "";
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
        if (field.required != 1 && field.required != 3 && field.code != "Ward" && field.code != "District") applyFields.push(field.code);
      }
      return applyFields;
    }
  
    filterNotInputFields() {
      this._returnData = AutoFormProcess.FormatToShowing(this.data, this.isCreatePopup, this.layerFields, this._notShowingEditorFields);
      this.basicInforData = Basic.sortObjectByArray(this._returnData, this._basicInforFields);
      this.detailInforData = Basic.diffenceBetweenObjects(this._returnData, this.basicInforData);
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
  
    closeModal() {
      if (this._isShowConfirmInputModal) this.confirmInputModalComponent.close();
      else this.confirmModalComponent.close();
    }
  
    syncData() {
      for (const [key, value] of Object.entries(this.basicInforData)) {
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
      for (const [key, value] of Object.entries(this.detailInforData)) {
        Object.keys(this.enterpriseDpiData).map(function (keyObj, index) {
          if (key.toLowerCase() === keyObj.toLowerCase() && typeof this.enterpriseDpiData[keyObj] === "string") value.value = this.enterpriseDpiData[keyObj];
          if (key.toLowerCase() === keyObj.toLowerCase() && typeof this.enterpriseDpiData[keyObj] === "object") {
            if (this.enterpriseDpiData[keyObj].code) value.value = this.enterpriseDpiData[keyObj].code;
          }
        }.bind(this));
      }
      this.toast.success(this.translate.instant("popup-editor-sync_enterprise_DPI_success"));
    }
  
    checkType(value) {
      return typeof value;
    }
  
    isValidCoordinates(value: string) {
      if (isNaN(+value)) return false;
      else return true;
    }
  
    checkDisabledSaveUpdateBtn(lon: string, lat: string) {
      if (this.selectedLayer.shapeType === DrawType.Polygon) {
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
  
    validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
      return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
    }
  
    //#endregion
  
  }
