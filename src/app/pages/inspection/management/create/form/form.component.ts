import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { FieldsService } from '@core/services/fields/fields.service';
import { LayerListModel, LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { PopupEditorInputModel } from "@reused/shared/models/popup.model";
import { FormSubscribedModel } from '@app/pages/maps/extended/shared/models/extended-management.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { Basic } from '@app/core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";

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

  constructor(public translate: TranslateService, private pubSubService: PubSubService,
    private fieldsDicService: FieldsService, private router: Router, private activatedRoute: ActivatedRoute,
    private mapService: MapService, private toast: ToastrService,
    private layerListService: LayerListService, private authService: AuthService,
    private basicService : BasicService) {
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
  // viewInMap(){
  //   this.onMapView.emit(this.publishData);
  // }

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
    for (let field of this.allFields) {
      if (this.checkShowingField(field.code)) {
        if (field.dataType === "string") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: this._isCreateExtened ? null : this._data[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel;

        if (field.dataType === "ObjType" && field.componentUI == "Combobox(SingleChoice)") {
          let value;
          if (this._isCreateExtened) value = null
          else value = this._data[Basic.lowercaseFirstLetter(field.code)] ? this._data[Basic.lowercaseFirstLetter(field.code)].code : null;

          this._returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: value,
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : "",
            required: field.required ? field.required : 0
          } as PopupEditorInputModel;
        }

        if ((field.dataType === "AdmstrProcedSector" || field.dataType === "BaseStatus") && field.componentUI == "Combobox(SingleChoice)") {
          let value;
          if (this._isCreateExtened) value = null
          else value = this._data[Basic.lowercaseFirstLetter(field.code)] ? this._data[Basic.lowercaseFirstLetter(field.code)].code : null;

          this._returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: value,
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : "",
            required: field.required ? field.required : 0
          } as PopupEditorInputModel;
        }

        if (field.dataType.includes("List") && field.componentUI == "Combobox(MultiChoice)") {
          let value;
          if (this._isCreateExtened) {
            value = null
          } else {
            let currentValue = this._data[Basic.lowercaseFirstLetter(field.code)] ? this._data[Basic.lowercaseFirstLetter(field.code)] : null;
            if (currentValue) {
              value = [];
              for (let item of currentValue) {
                value.push(item.code)
              }
            } else {
              value = null;
            }
          }
          this._returnData[field.code] = {
            type: "ArrayObjType",
            name: field.name,
            seqNumber: field.seqNum,
            value: this._isCreateExtened ? null : value,//dạng string[]
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : "",
            required: field.required ? field.required : 0
          } as PopupEditorInputModel;
        }

        if (field.dataType === "double" || field.dataType === "int") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: this._isCreateExtened ? null : this._data[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel;

        if (field.dataType === "Date" || field.dataType === "DateTime") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: this._isCreateExtened ? null : this._data[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel;
      }
    }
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

  dataProcessingForActionObj(data) {
    let obj = {}
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any
      if (_value.type == "ObjType" && _value.componentUi == "Combobox(SingleChoice)") {
        if (_value.value) {
          obj[key] = {
            code: _value.value
          }
        } else {
          obj[key] = null
        }
      } else if (_value.type == "AdmstrProcedSector" && _value.componentUi == "Combobox(SingleChoice)") {
        if (_value.value) {
          obj[key] = {
            code: _value.value
          }
        } else {
          obj[key] = null
        }
      } else if (_value.type == "BaseStatus" && _value.componentUi == "Combobox(SingleChoice)") {
        obj[key] = 1;
      } else if (_value.type == "ArrayObjType" && _value.componentUi == "Combobox(MultiChoice)") {
        if (_value.value) {
          let stringArr = _value.value as string[];
          let arr = [];
          for (let i of stringArr) {
            arr.push({
              code: i
            })
          }
          obj[key] = arr;
        } else {
          obj[key] = null
        }
      } else {
        obj[key] = _value.value;
      }
      //edit coordinates/district/ward
      if (key === "district" || key === "shape") {
        obj["district"] = {
          code: _value.code
        };
      }
      if (key === "ward") {
        obj["ward"] = {
          code: _value.code
        };
      }
      if (key === "shape") {
        obj["shape"] = _value;
      }
    }
    obj["status"] = {
      code: "1"
    };
    return obj;
  }
  //#endregion

  getLayerFields(layerCode, layerSubCode) {
    this.allFields = [];
    this._returnData = {};
    try {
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getDataFromExtendedByCode(code, layerCode, layerSubCode) {
    try {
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  getDataFromExtendedById(id: string, layerCode: string, layerSubCode: string) {
    try {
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  submit() {
    let data = this.dataProcessingForActionObj(this._returnData);
    data["Code"] = this.baseEntData.code;
    data["Name"] = this.baseEntData.name;
    if (this._isCreateExtened) this.createExtend(data);
    else this.updateExtend(this._data.id, data);
  }

  createExtend(data) {
    try {
      this.mapService.addFeatureToLayer(this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("extended-management-action_create_success"));
          if (this._iscreateByCode) this.basicService.backToPreviousPage(`data-management/extended/${this.selectionExtendedLayer.code}/detail/${data["Code"]}`);
          else if (this._isCreateExtened) this.basicService.backToPreviousPage(`data-management/extended/${this.selectionExtendedLayer.code}`);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(this.translate.instant("global_system_error"));
    }
  }

  updateExtend(id: string, data) {
    try {
      this.mapService.updateFeatureToLayer(this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode, id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("extended-management-action_success"));
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(this.translate.instant("global_system_error"));
    }
  }

  back() {
    if (this._iscreateByCode) this.router.navigate([`data-management/extended/${this.selectionExtendedLayer.code}/detail`, this.baseEntData.code]);
    else if (this._isCreateExtened) this.router.navigate([`data-management/extended/${this.selectionExtendedLayer.code}`]);
    else this.router.navigate([`data-management/extended/${this.selectionExtendedLayer.code}/detail`, this.baseEntData.code],
      { queryParams: { id: this._data.id } });
  }

  checkFirstInputKey(key: string){
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }
}
