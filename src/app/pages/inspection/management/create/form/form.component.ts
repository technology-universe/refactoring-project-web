import { Component, OnInit } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListModel, LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { FormSubscribedModel } from '@app/pages/maps/extended/shared/models/extended-management.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { Basic } from '@app/core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';
import { Router } from "@angular/router";
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { AutoFormRegex } from '@core/lib/auto-form-regex';

@Component({
  selector: 'extended-form',
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss']
})
export class FormComponent implements OnInit {
  // @Output() onMapView = new EventEmitter<any>();

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _data: any = {};
  _title: string = "";
  _layerData: LayerEditorModel;
  _returnData: object = {};
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingEditorFields: string[] = PopupConfig.notShowingExtendedFields;
  _basicInforData: object;
  _detailInforData: object;

  _isCreateExtened: boolean = false;
  _iscreateByCode: boolean = false;

  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionDataLayer: LayerListModel = new LayerListModel;
  baseEntData: any = {};
  publishData: FormSubscribedModel = new FormSubscribedModel;

  allFields: LayerFieldsModel[] = [];
  codeField: LayerFieldsModel = new LayerFieldsModel;

  constructor(public translate: TranslateService, private router: Router, private mapService: MapService, private toast: ToastrService,
    private layerListService: LayerListService, private authService: AuthService, private basicService : BasicService) {
    this._iscreateByCode = this.router.url.includes("/createByCode")
  }

  ngOnInit(): void {
  }

  subscribedFromSelectionEnterprise(data: FormSubscribedModel) {
    this.selectionExtendedLayer = data.extendedLayer;
    this.selectionDataLayer = data.dataLayer;
    this.baseEntData = data.enterprise;
    this.publishData = data;
    this._isCreateExtened = data.isCreatePage;
    this._data = data.extendData;
    this.getLayerFields(this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode);
  }

  //#region Main Func
  getCodeField() {
    this.codeField = new LayerFieldsModel;
    for (let flds of this.allFields) {
      if (flds.code === "Code") this.codeField = flds;
    }
  }

  checkShowingField(field: string) {
    if (this._notShowingEditorFields.includes(field.toLowerCase())) return false;
    else return true;
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this._data, this._isCreateExtened, this.allFields, this._notShowingEditorFields);
  }

  formatDateTime(date: string) {
    return Basic.formatDate(date);
  }

  checkType(value) {
    return typeof value;
  }

  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1
    } else {
      return -1
    }
  }

  //#endregion
  getLayerFields(layerCode, layerSubCode) {
    this.allFields = [];
    this._returnData = {};
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.allFields = result.data as LayerFieldsModel[];
        this.getCodeField();
        this.filterNotInputFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getDataFromExtendedByCode(code, layerCode, layerSubCode) {
    this.mapService.getFeatureOfLayerByCode(code, layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (result.data[0]) {
          this._data = result.data[0];
          this._isCreateExtened = false;
        } else {
          this._data = null;
          this._isCreateExtened = true;
        }
        this.filterNotInputFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getDataFromExtendedById(id: string, layerCode: string, layerSubCode: string) {
    this.mapService.getFeatureOfLayerById(id, layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (result.data[0]) {
          this._data = result.data[0];
          this._isCreateExtened = false;
        } else {
          this._data = null;
          this._isCreateExtened = true;
        }
        this.filterNotInputFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  submit() {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data["Code"] = this.baseEntData.code;
      data["Name"] = this.baseEntData.name;
      if (this._isCreateExtened) this.createExtend(data)
      else this.updateExtend(this._data.id, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  createExtend(data) {
    this.mapService.addFeatureToLayer(this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("extended-management-action_create_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  updateExtend(id: string, data) {
    this.mapService.updateFeatureToLayer(this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode, id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("extended-management-action_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  back() {
    this.basicService.backToPreviousPage("inspection/management");
  }

  checkFirstInputKey(key: string){
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  //#endregion
}
