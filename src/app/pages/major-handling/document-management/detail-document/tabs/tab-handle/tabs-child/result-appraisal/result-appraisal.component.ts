import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { admstrProced, docDetail, ShapeModel } from '@app/pages/major-handling/shared/models/document.model';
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
import { MainService } from "@core/services/main/main.service";
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';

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
  // hidenAll: boolean = true;
  documentId: string;

  resultDoc: string;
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
  _isPass: boolean = false;
  editedLongitude: string = "";
  editedLatitude: string = "";
  admstrProced: admstrProced;
  validLongitude: boolean = false;
  validLatitude: boolean = false;
  isEditingNone: boolean = false;

  actTypeDataList: any[] = [];
  selectedAtcType: string = "";
  isCheckedEnterprise: boolean = false;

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
    readonly mapService: MapOLService,
    public activatedRoute: ActivatedRoute,
    private mainService: MainService
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.documentId = params.id; 
      // this.activeTab = params.id2;
    });
    this.isEditingNone = (localStorage.getItem("major-handling-tab") === "EDITING_NONE");
  }

  ngOnInit(): void {
    this.getDocumentID(this.documentId);
    this.loadActType();
  }
  loadData(res: docDetail) {
    this.resultDoc = res?.result?.code ? res?.result?.code : '';
    if (this.resultDoc == 'PASS') {
      this._isPass = true;
      // this.hidenAll = true;

      this.title = res.admstrProced.name;
      this.layerCode = res.admstrProced.objClassCodeITD;
      this.layerSubCode = res.admstrProced?.objClassSubCodeITD ? res.admstrProced?.objClassSubCodeITD : ''
      this.documentDetail = res;
      this.businessCode = this.documentDetail?.businessCode ? this.documentDetail?.businessCode : '';
      this.actType = res.actType.code;
      this.selectedAtcType = res.actType.code;
      this.getListObjClasses(this.layerCode, this.layerSubCode);
      this.actTypeName = res.actType.name;
    }else{
      this._isPass = false;
      this.admstrProced = {
        id: res.admstrProced.id,
        admstrProcedSectorId: res.admstrProced.admstrProcedSectorId,
        documentId: this.documentId
      }
    }
  }

  loadActType() {
    this.documentService.getListObjType().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.actTypeDataList = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onChangeActType($event) {
    this.selectedAtcType = $event;
  }

  getLayerFields(layerCode, layerSubCode) {  // chưa chạy
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        console.log(result); 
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

  openEdit(layerEditor: LayerEditorModel, data?: object) { // chưa chạy
    this._layerData = layerEditor;
    // this._data = data;

    this.selectedLayer = this.getSelectedLayerToEdit(layerEditor.code, layerEditor.subCode);
    let isEnt = Basic.checkValidJSONString(this.selectedLayer.extra) ? JSON.parse(this.selectedLayer.extra) : { isEnt: false };
    this._isEnt = typeof isEnt.isEnt === "boolean" ? isEnt.isEnt : false;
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

  open(layerEditor: LayerEditorModel, data?: object) { // chưa chạy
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
    if (this._data) {
      this.setPointOnMap(this._data.shape.coordinates[1], this._data.shape.coordinates[0]);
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

  setPointOnMap(lat, lon) {
    this.editedLatitude = lat;
    this.editedLongitude = lon;
    if (lat === "" || lon === "") {
      this.coord = null;
      this._mapAparaisal.refresh();
    } else {
      this.coord = [this.editedLongitude, this.editedLatitude]
    }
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
    this.layerListService.getList("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      console.log(result);
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
        let layerFilter = this.listLayers.filter(item => {
          let subCode = item?.subCode ? item?.subCode : ''
          if (item.code == layerCode && subCode == layerSubCode) return item
        })
        this.layerEditor = layerFilter[0];
        if (this.actType != 'LIC_NEW') {
          if (this.businessCode) {
            console.log('undifine',this.businessCode); // !businessCode
            this.getdataObj(this.layerEditor);
          }
          else {
            // this.hidenAll = true;
            this._isPass = true;
            this.notBussinessCode = this.translate.instant("document-result-appraisal-not-business-code")
          }
        }
        if (this.actType == 'LIC_NEW' && !this.businessCode) { 
          console.log('businessCode', this.businessCode);
          this.open(this.layerEditor);
        }
        if (this.actType == 'LIC_NEW' && this.businessCode) {
          console.log('businessCode', this.businessCode);
          this.getdataObj(this.layerEditor);
        }

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  // lấy dữ liệu khi Mã doanh nghiệp tồn tại
  getListObjClassesEdit(layerCode, layerSubCode) {
    this.layerListService.getList("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
        let layerFilter = this.listLayers.filter(item => {
          let subCode = item?.subCode ? item?.subCode : ''
          if (item.code == layerCode && subCode == layerSubCode) return item
        })

        this.layerEditor = layerFilter[0];
        this.getdataObj(this.layerEditor, true);

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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

  addFeature(data: object) {
    let obj = this.dataProcessingForActionObj(data);
    obj['shape'] = {
      type: this.selectedLayer.shapeType,
      coordinates: this.addingFeatureData
    }
    if (this.selectedLayer.shapeType === "Point") {
      obj['district'] = {
        code: this.addingFeatureDistWard.district.code,
      }
      obj['ward'] = {
        code: this.addingFeatureDistWard.ward.code,
      }
    }

    this.mapService.addFeatureToLayer(this.layerCode, this.layerSubCode, obj).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayer.name);
        // this.businessCode = this._returnData?.Code?.value;
        this.businessCode = this.getBusinessCodeValue(this._returnData);
        this.updateDocument();
        this.getdataObj(this.layerEditor);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      // this.toast.error(error.message);
      this.toast.error("Vui lòng chọn tọa độ khác!");
    })
  }

  getDocumentID(id) {
    this.documentService.getDocsByID(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      console.log(result);
      if (result.code == 0) {
        this.documentDetail = result.data;
        this.loadData(this.documentDetail);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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
      businessCode: this.businessCode,
      actType: {
        code: this.selectedAtcType
      }
    }
    this.documentService.updateDocumentId(this.documentDetail.id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.getDocumentID(this.documentId);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  // get data layer by code
  getdataObj(layerEditor, isEditer = false) {
    this.documentService.getInfoLayerById(layerEditor.code, this.businessCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._data = result.data;
        if (isEditer) {
          this.openEdit(layerEditor, result.data);
        } else {
          this.open(layerEditor, result.data);
        }
      } else {
        this.open(layerEditor, result.data);
        if (!this.authService.checkInvalidResponse(result)) this.toast.warning(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getInfoLayerData(callbackFn) {
    this.documentService.getInfoLayerById(this.layerCode, this.businessCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        // this._data = result.data;
        callbackFn(result.data);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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
      icon = "mdi mdi-order-alphabetical-ascending";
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

  isValidInfoForm() {
    if (!this.editedLongitude || !this.editedLatitude) {
      this.validLongitude = true;
      this.toast.error("Vui lòng chọn Tọa độ.");
      return false;
    }

    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (!requirementData.isValid) {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(
        this.translate
          .instant("popup-editor-error_required")
          .replace("{fields}", fields)
      );
    }
    return requirementData.isValid;
  }

  onChangeInputText($event) {
    if ($event.key === 'Code' || $event.key === 'BusinessCode') {
      this.isCheckedEnterprise = false;
      this.setPointOnMap("", "");
    }
  }

  isValidCheckedEnterpise() {
    if (!this.isCheckedEnterprise) {
      this.toast.error("Vui lòng chọn nút kiểm tra Mã doanh nghiệp trước khi Xác nhận.");
      return false;
    }
    return true;
  }

  // edit data
  submitEdit() {
    if (!this.isValidInfoForm()) return;

    this.saveUpdate();
  }

  // add point
  submitCreate() {    
    if (!this.isValidInfoForm()) return;

    this.addFeature(this._returnData);
  }

  editData() {
    this._isDisableInput = true;
    this._editdata = true;
    this.isEditCoor = true;
    this._isCreateNew = false;
    this.isCheckedEnterprise = true;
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
    
    delete editResult["Code"];
    Object.keys(editResult).map(function (key, index) {
      editResult[key].value = editResult[key].value ? editResult[key].value : null;
    });

    if (this._data.shape.type === "Point" && this.editedLongitude != this._data.shape.coordinates[0] && this.editedLatitude != this._data.shape.coordinates[1]) {
      let coord = [parseFloat(this.editedLongitude), parseFloat(this.editedLatitude)];
      editResult['shape'] = {
        type: this._data.shape.type,
        coordinates: coord
      }
      // let geom = this.mapService.getGeometryFromCoordinates(coord);
      // this.mapService.spatialQueryGetWardDistrict(geom, (e) => {
      //   editResult = { ...editResult, ...e };
      //   let returnData = {
      //     data: editResult,
      //     id: this._data.id
      //   }
      //   this.onSavePopupUpdate(returnData);
      // })
      editResult['district'] = this.addingFeatureDistWard.district;
      editResult['ward'] = this.addingFeatureDistWard.ward;
      const returnData = {
        data: editResult,
        id: this._data.id
      };
      this.onSavePopupUpdate(returnData);
    } else {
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
    this.mapService.updateFeatureToLayer(layerCode, layerSubCode, featureId, obj).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._editdata = false;
        this.isEditCoor = false;
        this._isDisableInput = false;
        this._isCreateNew = false;

        this.toast.success(this.translate.instant("editor-widget-update_success") + this.selectedLayer.name);
        this.updateDocument();
        this.getDocumentID(this.documentId);

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })

  }

  openLicense() {
    this._modalLicense.open('LICENSE', this.documentDetail);
  }

  getBaseEntByCode(code: string){
    this.mainService.getBaseEntByCode(code, this.layerCode, this.layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let interpriseData = result.data;
        if (interpriseData.length == 0) {
          this.toast.warning("Doanh nghiệp không tồn tại. Vui lòng chọn Xác nhận để tạo mới.");
          this._isCreateNew = true;
          this._editdata = true;
          this.isCheckedEnterprise = true;
          this._isDisableInput = true;

        } else if (interpriseData.length == 1) {
          let enterpriseDpiData = interpriseData[0] as EnterpriseDpiModel;
          this.setEnterpriseDataToForm(enterpriseDpiData);

        } else if (interpriseData.length >= 2) {

          let businessCodeValue = this._basicInforData["BusinessCode"].value;
          if (!businessCodeValue) {
            this.toast.error("Vui lòng nhập Mã cửa hàng (mã chi nhánh).");
            return;
          }
          this.mainService.getBaseEntByBusinessCodev2(businessCodeValue, this.layerCode, this.layerSubCode).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              let enterpriseDpiData = result.data as EnterpriseDpiModel;
              this.setEnterpriseDataToForm(enterpriseDpiData);
            } else {
              if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
          }, error => {
            this.toast.error(error.message);
          });
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  setEnterpriseDataToForm(interpriseData) {
    this.enterpriseDpiData = interpriseData as EnterpriseDpiModel;
    if (this.enterpriseDpiData.id) {
      this.syncData();
      this._isDisableInput = true;
    }
    this._isCreateNew = false;
    this._editdata = true;
    this.isEditCoor = true;
    this.isCheckedEnterprise = true;
    this._isDisableInput = true;
    this.getListObjClassesEdit(this.layerCode, this.layerSubCode); // Cập nhật this._data.
  }

  getBusinessCodeValue(infoData) {
    let businessCode = (infoData ? ((infoData["BusinessCode"]) ? infoData["BusinessCode"].value : infoData["Code"].value) : '');
    return businessCode;
  }

  checkEnterpriseDataDPI() {
    console.log(this._basicInforData); // chưa có _basicInforData
    this.businessCode = this.getBusinessCodeValue(this._basicInforData);
    let codeValue = this._basicInforData ? this._basicInforData["Code"].value : '';
    this.getBaseEntByCode(codeValue);
  }

  syncDataFromEnterpriseDPI() {
    // let code = this._basicInforData["Code"].value;
    let code = this.getBusinessCodeValue(this._basicInforData);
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
    this.toast.success(this.translate.instant("popup-editor-sync_enterprise_DPI_success"));
  }

  checkConstraintFieldByAnother(parent: string, condition: string): boolean {
    // if (!parent) return true;
    // else {
    //   let checkValueArr = []
    //   if (Basic.checkValidJSONString(condition)) checkValueArr = JSON.parse(condition);
    //   if (!checkValueArr.length) return true
    //   else {
    //     let bool = false;
    //     for (let val of checkValueArr) {
    //       if (this._returnData[parent].value === val) {
    //         bool = true;
    //         break;
    //       }
    //     }
    //     return bool;
    //   }
    // }
    return true;
  }
}
