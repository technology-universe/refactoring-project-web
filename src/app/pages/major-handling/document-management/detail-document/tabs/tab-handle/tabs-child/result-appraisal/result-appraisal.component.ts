import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { Basic } from '@app/core/lib/basic';
import { MapService } from '@app/core/map/services/map.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { docDetail, ShapeModel } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ConfirmInputModalComponent } from '@app/reused/confirm-input-modal/confirm-input-modal.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ChildTableModel, EnterpriseDpiModel, LayerEditorModel, LayerFieldsModel, LayerListModel } from '@app/shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ModalLicenseComponent } from '../../../../modal/modal-license/modal-license.component';
import { LinkTableMngForDocComponent } from './link-table-mng/link-table-mng.component';
import { MapAppraisalComponent } from './map/map.component';

@Component({
  selector: 'result-appraisal',
  templateUrl: './result-appraisal.component.html',
  styleUrls: ['./result-appraisal.component.scss']
})
export class ResultAppraisalComponent implements OnInit {
  layerFields: LayerFieldsModel[] = [];
  selectedLayer: LayerListModel;
  listLayers: LayerListModel[] = [];
  addingFeatureData: object;
  addingFeatureDistWard: any;
  documentDetail: docDetail;
  refes: string;
  businessCode: string = '';
  actType: string;
  linkTable: ChildTableModel[] = [];
  appliedFields: string[] = [];
  coord: any;
  isEditCoor: boolean;
  layerEditor: LayerEditorModel;
  title: string;
  actTypeName: string;
  createContent: string = "popup-editor-sync_enterprise_DPI_confirm_input";
  updateContent: string = "popup-editor-sync_enterprise_DPI_confirm";
  enterpriseDpiData: EnterpriseDpiModel = new EnterpriseDpiModel;
  notBussinessCode: string;
  hidenAll: boolean = true;
  documentId: string;

  _returnData: any;
  _basicInforData: object;
  _detailInforData: object;
  _data: any;
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingEditorFields: string[] = PopupConfig.notShowingEditorFields;
  _isEnt: boolean = false;
  _isCreateNew: boolean = true;
  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _layerData: LayerEditorModel;
  _editdata: boolean = false;
  _isDisableInput: boolean = false;
  _isShowConfirmInputModal: boolean = false;

  editedLongitude: string = "";
  editedLatitude: string = "";

  validLongitude: boolean = false;
  validLatitude: boolean = false;

  layerCode: string;
  layerSubCode: string;

  type: string = "update";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(MapAppraisalComponent) _mapAparaisal
  @ViewChild(LinkTableMngForDocComponent) _linkTableModal: LinkTableMngForDocComponent;
  @ViewChild(ModalLicenseComponent) _modalLicense: ModalLicenseComponent;
  @ViewChild(ConfirmInputModalComponent) _confirmInputSync: ConfirmInputModalComponent;
  @ViewChild(ConfirmModalComponent) _confirmSync: ConfirmModalComponent;

  constructor(
    private layerListService: LayerListService,
    public translate: TranslateService,
    public toast: ToastrService,
    public authService: AuthService,
    private documentService: DocumentService,
    readonly mapService: MapService,
    public activatedRoute: ActivatedRoute,

  ) {
    this.activatedRoute.params.subscribe(params => {

      this.documentId = params.id;
      // this.activeTab = params.id2;

    })
  }

  ngOnInit(): void {
    this.getDocumentID(this.documentId);
    // this.documentService.documentDetailObservable.subscribe(res => {
    //   if (res != null) {
    //     this.businessCode = '';
    //     this.layerCode = '';
    //     this.layerSubCode = '';
    //     this.documentDetail = null;
    //     this.actType = '';
    //     this.actTypeName = '';
    //     this._returnData = null;
    //     this._basicInforData = {};
    //     this._detailInforData = {};
    //     this._data = null;
    //     this.loadData(res)
    //   } if (res == null) {
    //     this.businessCode = '';
    //     this.layerCode = '';
    //     this.layerSubCode = '';
    //     this.documentDetail = null;
    //     this.actType = '';
    //     this.actTypeName = '';
    //     this._returnData = null;
    //     this._basicInforData = {};
    //     this._detailInforData = {};
    //     this._data = null;
    //   }
    // })
  }
  loadData(res) {
    // debugger
    this.title = res.admstrProced.name;
    this.layerCode = res.admstrProced.objClassCodeITD;
    this.layerSubCode = res.admstrProced.objClassSubCodeITD;
    this.documentDetail = res;
    // this.documentId = res.id;
    this.businessCode = this.documentDetail?.businessCode;
    this.actType = res.actType.code;
    this.getListObjClasses(this.layerCode, this.layerSubCode);
    this.actTypeName = res.actType.name;
  }
  getLayerFields(layerCode, layerSubCode) {
    try {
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this._data, this._isCreateNew, this.layerFields, this._notShowingEditorFields);
    this._basicInforData = Basic.sortObjectByArray(this._returnData, this._basicInforFields);
    this._detailInforData = Basic.diffenceBetweenObjects(this._returnData, this._basicInforData);
    if (this._isCreateNew) {
      this.insertData();
    }
  }
  insertData() {
    if (this._returnData.Address) {
      this._returnData.Address.value = this.documentDetail?.address;
    }
    if (this._returnData.Email) {
      this._returnData.Email.value = this.documentDetail?.email;
    }
    if (this._returnData.Name) {
      this._returnData.Name.value = this.documentDetail?.orgName;
    }
    if (this._returnData.PhoneNumber) {
      this._returnData.PhoneNumber.value = this.documentDetail?.phoneNumber;
    }

  }
  open(layerEditor: LayerEditorModel, data?: object) {
    if (data) {
      this._isCreateNew = false;
      this.isEditCoor = false;
      this._isDisableInput = false;
      this._editdata = false;

    }
    else {
      this._isCreateNew = true;
      this.isEditCoor = true;
      this._isDisableInput = true;
      this._editdata = true;
    }
    this._layerData = layerEditor;
    // this._data = data;

    this.selectedLayer = this.getSelectedLayerToEdit(layerEditor.code, layerEditor.subCode);
    let isEnt = Basic.checkValidJSONString(this.selectedLayer.extra) ? JSON.parse(this.selectedLayer.extra) : { isEnt: false };
    this._isEnt = typeof isEnt.isEnt === "boolean" ? isEnt.isEnt : false;
    //edit coordinates    
    if (this._data) {
      this.editedLatitude = this._data.shape.coordinates[1];
      this.editedLongitude = this._data.shape.coordinates[0];
      this.coord = [this.editedLongitude, this.editedLatitude]
    }
    this.linkTable = [];
    if (Basic.checkValidJSONString(this.selectedLayer.extra)) {
      let extraData = JSON.parse(this.selectedLayer.extra)
      if (extraData.childs) {
        for (let item of extraData.childs) {
          this.linkTable.push(this.processAndRenderColorAndIcon(item))
        }
      }
    }
    this.getLayerFields(layerEditor.code, layerEditor.subCode)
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

  getListObjClasses(layerCode, layerSubCode) {
    try {
      this.layerListService.getList("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
          let layerFilter = this.listLayers.filter(item => item.code == layerCode && item.subCode == layerSubCode)
          this.layerEditor = layerFilter[0];
          // debugger
          if (this.actType != 'LIC_NEW') {
            if (this.businessCode) {
              this.getdataObj(this.layerEditor);
            }
            else {
              this.hidenAll = true;
              this.notBussinessCode = this.translate.instant("document-result-appraisal-not-business-code")
            }
          }
          if (this.actType == 'LIC_NEW' && !this.businessCode) {
            this.open(this.layerEditor);
          }
          if (this.actType == 'LIC_NEW' && this.businessCode) {
            this.getdataObj(this.layerEditor);
          }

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

  toggleBasicInfor() {
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor() {
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }
  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1
    } else {
      return -1
    }
  }

  // coordinate and valid
  isValidCoordinates(value: string) {
    if (isNaN(+value)) return false;
    else return true;
  }
  getCoor(shap: ShapeModel) {
    this.editedLongitude = shap.coord[0];
    this.editedLatitude = shap.coord[1];
    this.addingFeatureDistWard = shap.distWard;
    this.addingFeatureData = shap.coord
  }
  // refreshAdd() {
  //   this._mapAparaisal.refes();
  // }

  editedLongitudeChange($event) {
    if ($event) {
      this.validLongitude = false;
      return
    }
  }
  editedLatitudeChange($event) {
    if ($event) {
      this.validLatitude = false;
      return
    }
  }
  checkDisabledSaveUpdateBtn(lon: string, lat: string) {
    if (this.selectedLayer?.shapeType === "Polygon") {
      return false
    } else {
      if (lon && lat && this.isValidCoordinates(lon) && this.isValidCoordinates(lat)) {
        return false;
      } else return true;
    }
  }

  // add point
  submitCreate() {
    if (!this.editedLongitude) {
      this.validLongitude = true;
      return
    }
    if (!this.editedLatitude) {
      this.validLatitude = true;
      return
    }
    this.addFeature(this._returnData);
  }

  addFeature(data: object) {
    let obj = this.dataProcessingForActionObj(data);
    //create shape
    obj['shape'] = {
      type: this.selectedLayer.shapeType,
      coordinates: this.addingFeatureData
    }
    //create dist/ward
    if (this.selectedLayer.shapeType === "Point") {
      obj['district'] = {
        code: this.addingFeatureDistWard.district.code,
      }
      obj['ward'] = {
        code: this.addingFeatureDistWard.ward.code,
      }
    }

    try {
      this.mapService.addFeatureToLayer(this.layerCode, this.layerSubCode, obj).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayer.name);
          this.businessCode = this._returnData?.Code?.value;
          this.updateDocument();
          // this._editdata = false;
          // this._isCreateNew = false;
          // this._isDisableInput = false;
          
          // console.log(this.documentDetail)
          this.getdataObj(this.layerEditor);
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
  getDocumentID(id) {
    try {
      this.documentService.getDocsByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.documentDetail = result.data;
          this.loadData(this.documentDetail)
          // this.documentService.shareRefesDocumentDetail(true);
          // console.log(this.documentDetail)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  dataProcessingForActionObj(data) {
    let obj = {}
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any
      if (_value.componentUi == "Combobox(SingleChoice)") {
        if (_value.value) {
          obj[key] = {
            code: _value.value
          }
        } else {
          obj[key] = null
        }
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
      } else if (_value.type == "string") {
        obj[key] = Basic.trimAndRemoveDoubleSpace(_value.value);
      } else if (_value.type == "DateTime") {
        obj[key] = Basic.DateTimeLocalToDateTime(_value.value);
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
      //applied fields
      if (key === "appliedFields") {
        obj["appliedFields"] = _value;
      }
    }

    return obj;
  }
  //update document
  updateDocument() {
    let data = {
      BusinessCode: this.businessCode
    }
    try {
      this.documentService.updateDocumentId(this.documentDetail.id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // this.getDocumentID(this.documentId);
          // publish add success to Editor Widget
          // this.publishAddingSuccess(); 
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

  // get data layer by code

  getdataObj(layerEditor) {
    try {
      this.documentService.getInfoLayerById(layerEditor.code, this.businessCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._data = result.data;
          this.open(layerEditor, result.data);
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

  //link table
  processAndRenderColorAndIcon(child: ChildTableModel) {
    let icon = "mdi mdi-file-table-box";
    let color = "success";

    if (child.name.toLowerCase().includes("sự cố")) {
      icon = "mdi mdi-alert-outline";
      color = "warning";
    }

    if (child.name.toLowerCase().includes("sản lượng")) {
      icon = "mdi mdi-weight-kilogram";
      color = "primary";
    }

    if (child.name.toLowerCase().includes("thiết bị") && child.name.toLowerCase().includes("sự cố")) {
      icon = "mdi mdi-fire-extinguisher";
      color = "danger";
    }

    if (child.name.toLowerCase().includes("chi tiết")) {
      icon = "mdi mdi-order-alphabetical-ascending";//mdi-information-outline
      color = "info";
    }

    if (child.name.toLowerCase().includes("doanh thu")) {
      icon = "mdi mdi-currency-usd";
      color = "warning";
    }

    child["iconCode"] = icon;
    child["btnColor"] = color;

    return child;
  }

  openLinkTableModal(child: ChildTableModel) {
    this._linkTableModal.open(child, this._data, this.selectedLayer);
  }

  // edit data
  submitEdit() {
    this._editdata = false;
    this.isEditCoor = false;
    this._isDisableInput = false;
    this._isCreateNew = false;
    this.saveUpdate();
  }
  editData() {

    this._isDisableInput = true;
    this._editdata = true;
    this.isEditCoor = true;
    this._isCreateNew = false;

  }
  cancel() {
    this.open(this.layerEditor, this._data);
    this.isEditCoor = false;
    this._editdata = false;
    this._isDisableInput = false;
    this._isCreateNew = false;
  }
  saveUpdate() {
    let editResult = { ...this._basicInforData, ...this._detailInforData };
    editResult["appliedFields"] = this.appliedFields;
    //delete fields code when update
    delete editResult["Code"];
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
        this.onSavePopupUpdate(returnData);
      })
    } else { // edit Polygon or not change coordinates Point
      let returnData = {
        data: editResult,
        id: this._data.id
      }
      this.onSavePopupUpdate(returnData);
    }
  }

  renderAppliedFields(objFields: LayerFieldsModel[]) {
    let applyFields = [];
    for (let field of objFields) {
      if (field.required != 1 && field.required != 3) applyFields.push(field.code);
    }
    return applyFields;
  }
  onSavePopupUpdate($event) {
    this.updateFeature(this.selectedLayer.code, this.selectedLayer.subCode, $event.id, $event.data)
  }

  updateFeature(layerCode: string, layerSubCode: string, featureId: string, data: object) {
    let obj = this.dataProcessingForActionObj(data) as any;
    try {
      this.mapService.updateFeatureToLayer(layerCode, layerSubCode, featureId, obj).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // this.mapService.removeDragGraphic();
          // this.isUpdatingFeature = false;
          this.toast.success(this.translate.instant("editor-widget-update_success") + this.selectedLayer.name);
          this.updateDocument();
          this.getDocumentID(this.documentId);
          //refresh popup and load layer
          // if (obj.shape) {
          //   this.mapImageLayers.refresh();
          //   this.getClickData({ Id: featureId });
          // } else {
          //   this.mapImageLayers.refresh();
          //   this.getClickData({ Id: featureId })
          //   this._popupEditor.closeAndRemoveGraphic();
          // }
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

  // lincense
  openLicense() {
    this._modalLicense.open('LICENSE', this.documentDetail);
  }
  // sync data
  syncDataFromEnterpriseDPI() {
    let code = this._basicInforData["Code"].value;
    if (this._isCreateNew && !code) {
      this._confirmInputSync.open("");
      this._isShowConfirmInputModal = true;
    }
    if (this._isCreateNew && code) {
      this.updateContent = this.translate.instant("popup-editor-sync_enterprise_DPI_confirm").replace("{code}", code);
      this._confirmSync.open(code);
      this._isShowConfirmInputModal = false;
    }
    if (!this._isCreateNew) {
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
  closeModal() {
    if (this._isShowConfirmInputModal) this._confirmInputSync.close();
    else this._confirmSync.close();
  }
  getEnterpriseDpi(code: string) {
    try {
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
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
    this.toast.success(this.translate.instant("popup-editor-sync_enterprise_DPI_success"));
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
}
