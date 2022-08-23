import { Component, OnInit, ViewChild , } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListModel, LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { FormSubscribedModel } from '@app/pages/maps/extended/shared/models/extended-management.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';
import { Router } from "@angular/router";
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { PlanService } from '@app/pages/inspection/shared/services/plan.service';

@Component({
  selector: 'extended-form',
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss']
})
export class FormComponent implements OnInit {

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

  //TODO i18ndev
  @ViewChild(FileUploadModalComponent) _uploadFileModal: FileUploadModalComponent;
  inspectionFileType: string = "InspectionDoc"
  modalTitle: string = 'Tải tập tin';
  title: string = "";
  subTitle: string = "";
  fileInfoUploaded: FilesUploadModel[] = [];
  inspectionScope: any;
  selectedScope: any;

  constructor(public translate: TranslateService, private router: Router, private mapService: MapService, private toast: ToastrService,
    private layerListService: LayerListService, private authService: AuthService, private basicService: BasicService,
    private planService: PlanService) {
    this._iscreateByCode = this.router.url.includes("/createByCode")
  }

  ngOnInit(): void {
  }

  subscribedFromSelectionEnterprise(data: any) {
    debugger
    this.selectionExtendedLayer = data.extendedLayer;
    this.selectionDataLayer = data.dataLayer;
    this.baseEntData = data.enterprise;
    this.publishData = data;
    this._isCreateExtened = data.isCreatePage;
    this._data = data.extendData;
    this.selectedScope = data.selectedScope;
    this.getLayerFields(this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode);
  }

  //#region Main Func + Auto Form
  back() {
    this.basicService.backToPreviousPage("inspection/management");
  }

  // getDataFromExtendedByCode(code, layerCode, layerSubCode) {
  //   this.mapService.getFeatureOfLayerByCode(code, layerCode, layerSubCode).subscribe(rs => {
  //     let result = rs as ApiReturnModel;
  //     if (result.code == 0) {
  //       if (result.data[0]) {
  //         this._data = result.data[0];
  //         this._isCreateExtened = false;
  //       } else {
  //         this._data = null;
  //         this._isCreateExtened = true;
  //       }
  //       this.filterNotInputFields();
  //     } else {
  //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //     }
  //   }, error => {
  //     this.toast.error(error.message);
  //   })
  // }

  // getDataFromExtendedById(id: string, layerCode: string, layerSubCode: string) {
  //   this.mapService.getFeatureOfLayerById(id, layerCode, layerSubCode).subscribe(rs => {
  //     let result = rs as ApiReturnModel;
  //     if (result.code == 0) {
  //       if (result.data[0]) {
  //         this._data = result.data[0];
  //         this._isCreateExtened = false;
  //       } else {
  //         this._data = null;
  //         this._isCreateExtened = true;
  //       }
  //       this.filterNotInputFields();
  //     } else {
  //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //     }
  //   }, error => {
  //     this.toast.error(error.message);
  //   })
  // }
  //#endregion

  //#region upload file
  openUploadFileModal() {
    this._uploadFileModal.open(this.modalTitle, this.title, this.subTitle);
  }

  updateURL($event) {
    this.fileInfoUploaded = [...$event];
  }
  //#endregion

  //#region Auto Form
  getCodeField() {
    this.codeField = new LayerFieldsModel;
    for (let flds of this.allFields) {
      if (flds.code === "Code") this.codeField = flds;
    }
  }

  filterNotInputFields() {
    debugger
    if (this._iscreateByCode) { // button tạo mới trong form Chi tiết.
      this._returnData = AutoFormProcess.FormatToShowing(null, true, this.allFields, this._notShowingEditorFields);
      if (this._returnData['InspectionScope']) {
        let inspectionCode = this._data.inspectionScope.code;
        this._returnData['InspectionScope'].value = inspectionCode
        this.inspectionScope = this._returnData['InspectionScope'];
        delete this._returnData['InspectionScope'];
      }
    } else {
      if (this._isCreateExtened) { // button tạo mới ngoài form Chi tiết. this._data = null;
        this._returnData = AutoFormProcess.FormatToShowing(this._data, true, this.allFields, this._notShowingEditorFields);
        if (this._returnData['InspectionScope']) {
          this.inspectionScope = this._returnData['InspectionScope'];
          delete this._returnData['InspectionScope'];
        }
      } else { // button chỉnh sửa trong form Chi tiết.
        this._returnData = AutoFormProcess.FormatToShowing(this._data, false, this.allFields, this._notShowingEditorFields);
        if (this._returnData['InspectionScope']) {
          this.inspectionScope = this._returnData['InspectionScope'];
          delete this._returnData['InspectionScope'];
        }
      }
    }
  }

  onFormChange($event) {
    this._returnData = $event;
  }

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
  //#endregion

  submit() {
    if (this._iscreateByCode) { // button tạo mới trong form Chi tiết.
      this._returnData["InspectionScope"] = this.inspectionScope;
    } else {
      if (this._isCreateExtened) { // button tạo mới ngoài form Chi tiết.
        this._returnData["InspectionScope"] = this.inspectionScope;
        this._returnData["InspectionScope"].value = this.selectedScope.code;
      } else {
        this._returnData["InspectionScope"] = this.inspectionScope;
      }
    }

    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      // if (this.selectedScope === 'OUTPLAN') {
      //   data["Fields"] = this.selectionDataLayer;
      // }
      if (!data["Fields"]) data["Fields"] = this.selectionDataLayer;
      data["Code"] = this.baseEntData.businessCode;
      data["Name"] = this.baseEntData.name;

      let filesUpload = [];
      for (let item of this.fileInfoUploaded) {
        let itemFile = {
          "InspectionCode": data["Code"],
          "FileName": item.fileName,
          "Name": item.name,
          "FileSize": item.fileSize.toString(),
          "FileType": this.inspectionFileType,
          "FileURL": item.downloadFileURI
        };
        filesUpload.push(itemFile);
      }
      data["Files"] = filesUpload;

      debugger
      if (this._isCreateExtened) this.createExtend(data)
      else this.updateExtend(this._data.id, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields));
    }
    if (this._returnData['InspectionScope']) {
      delete this._returnData['InspectionScope'];
    }
  }

  // {
  //   "Time": "2022-08-23",
  //   "Objects": null,
  //   "Fields": {
  //     "code": "ChemicalEnt",
  //     "name": "Doanh nghiệp hoạt động hóa chất",
  //     "nameEn": "ChemicalEnt",
  //     "hasPerm": 1,
  //     "hasShape": 1,
  //     "funcModuleCode": "FMITDA",
  //     "shapeType": "Point",
  //     "iconUrl": "http://113.161.160.168:7444/assets/icon-layer/new/chemiscal.png",
  //     "layerUrl": "https://vnptbinhduong.vn:6444/arcgis/rest/services/DataManagement/AllDataLayers_v1/FeatureServer/23",
  //     "codeOnDb": "ITD_ChemicalEnts",
  //     "extra": "{\"isEnt\":true,\"childs\":[{\"code\":\"ChemicalEntEqpt\",\"subCode\":null,\"name\":\"Trang thiết bị ứng phó sự cố\"},{\"code\":\"ChemicalIncdtLog\",\"subCode\":null,\"name\":\"Quản lý sự cố theo thời gian\"},{\"code\":\"ChemicalDepot\",\"subCode\":null,\"name\":\"Kho chứa\"},{\"code\":\"ChemicalOfEnt\",\"subCode\":null,\"name\":\"Danh mục chi tiết hóa chất\"}]}",
  //     "id": "bb8798b5-d5ea-4d06-84b7-3af0e844d2db"
  //   },
  //   "Type": null,
  //   "ImplementAgency": null,
  //   "CoordinateAgency": null,
  //   "InspectionContent": null,
  //   "Results": "P TEST01 Kết quả",
  //   "TypeViolation": {
  //     "code": "SAFETY"
  //   },
  //   "Conclude": "P TEST01 Kết luận",
  //   "HandlingViolations": "P TEST01 Xử lý vi phạm hành chính",
  //   "ViolationsRemedialResults": "P TEST01 Kết quả khắc phục vi phạm",
  //   "Forced": "P TEST01 Cưỡng chế thi hành (nếu có)",
  //   "FollowUpFix": "P TEST01 Theo dõi khắc phục",
  //   "Note": "P TEST01 Ghi chú",
  //   "Status": {
  //     "code": "1"
  //   },
  //   "InspectionScope": {
  //     "code": "OUTPLAN"
  //   },
  //   "Code": "3700611994",
  //   "Name": "CHI NHÁNH CÔNG TY TNHH GOSHU KOHSAN (VIỆT NAM)",
  //   "Files": [
  //     {
  //       "InspectionCode": "3700611994",
  //       "FileName": "59D1697EEB0D68A764A8351AEE39BFD6.PDF",
  //       "Name": "b27bc3aa_Tài_liệu_upload_v1.pdf",
  //       "FileSize": "36298",
  //       "FileType": "InspectionDoc",
  //       "FileURL": "http://113.161.160.168:9977/File/DownloadNew/InspectionDoc/59D1697EEB0D68A764A8351AEE39BFD6.PDF"
  //     },
  //     {
  //       "InspectionCode": "3700611994",
  //       "FileName": "2F535F1C0DB9553FD6761A9DB1E11D0B.XLS",
  //       "Name": "20efd5b4_test.xls",
  //       "FileSize": "25088",
  //       "FileType": "InspectionDoc",
  //       "FileURL": "http://113.161.160.168:9977/File/DownloadNew/InspectionDoc/2F535F1C0DB9553FD6761A9DB1E11D0B.XLS"
  //     }
  //   ]
  // }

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
}
