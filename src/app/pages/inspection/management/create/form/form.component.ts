import { Component, OnInit, ViewChild, } from '@angular/core';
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
import { FilesUploadModel, FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { PlanService } from '@app/pages/inspection/shared/services/plan.service';
import { MapOLService } from '@app/core/map-ol/services/map.service';

@Component({
  selector: 'extended-form',
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss']
})
export class FormComponent implements OnInit {

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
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

  //file
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];

  inspectionScopeStore: any;
  selectedScope: any;

  constructor(public translate: TranslateService, private router: Router, private mapService: MapOLService, private toast: ToastrService,
    private layerListService: LayerListService, private authService: AuthService, private basicService: BasicService,
    private planService: PlanService) {
    this._iscreateByCode = this.router.url.includes("/createByCode")
  }

  ngOnInit(): void {
  }

  subscribedFromSelectionEnterprise(data: any) {
    this.selectionExtendedLayer = data.extendedLayer;
    this.selectionDataLayer = data.dataLayer;
    this.baseEntData = data.enterprise;
    this.publishData = data;
    this._isCreateExtened = data.isCreatePage;
    this._data = data.extendData;
    this.selectedScope = data.selectedScope;
    this.getLayerFields(this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode);
  }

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

  //#region upload file
  openUploadFileModal() {
    this._uploadFileModal.open(this.modalTitle, this.title, this.subTitle);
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
    let saveInspectionScopeValue = (inspectionCodeValue) => {
      if (this._returnData['InspectionScope']) {
        this._returnData['InspectionScope'].value = inspectionCodeValue;
        this.inspectionScopeStore = this._returnData['InspectionScope'];
        delete this._returnData['InspectionScope'];
      }
    };

    if (this._iscreateByCode) { // button tạo mới trong form Chi tiết. this._data = null;
      this._returnData = AutoFormProcess.FormatToShowing(null, true, this.allFields, this._notShowingEditorFields);

      let inspectionCode = this._data.inspectionScope?.code;
      saveInspectionScopeValue(inspectionCode);
    } else {
      if (this._isCreateExtened) { // button tạo mới ngoài form Chi tiết. this._data = null;
        this._returnData = AutoFormProcess.FormatToShowing(this._data, true, this.allFields, this._notShowingEditorFields);
        saveInspectionScopeValue(null);
      } else { // button chỉnh sửa trong form Chi tiết.
        this._returnData = AutoFormProcess.FormatToShowing(this._data, false, this.allFields, this._notShowingEditorFields);
        let inspectionCode = this._data.inspectionScope.code;
        this.fileUploaded = this._data['files'] ? this._data['files'] : [];
        saveInspectionScopeValue(inspectionCode);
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

  updateFile($event) {
    this.fileUpload = [...$event.fileUpload];
    this.fileUploaded = [...$event.fileUploaded];
    // //giao nhau
    // const intersect = this.fileUpload.filter(fu => {
    //   return this.fileUploaded.some(fud => fud.fileName == fu.name)
    // })
    // // loại bỏ phân giao nhau
    // this.fileUpload = this.fileUpload.filter(fu => {
    //   return !intersect.some(its => its.name == fu.name);
    // })
    // // giữ lại các file trùng
    // this.fileUploaded = this.fileUploaded.filter(fud => {
    //   return intersect.some(its => its.name == fud.fileName);
    // })
  }

  handleSubmit() {
    if (this._iscreateByCode) { // button tạo mới trong form Chi tiết.
      this._returnData["InspectionScope"] = this.inspectionScopeStore;
    } else {
      if (this._isCreateExtened) { // button tạo mới ngoài form Chi tiết.
        this._returnData["InspectionScope"] = this.inspectionScopeStore;
        this._returnData["InspectionScope"].value = this.selectedScope.code;
      } else {
        this._returnData["InspectionScope"] = this.inspectionScopeStore;
      }
    }
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      if (this.fileUpload.length > 0) {
        this.planService.uploadFile(this.fileUpload, this.inspectionFileType).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.fileUploaded.forEach(fud => {
              if(!fud.fileURL){
                fud.fileURL = result.data.find(rf => rf.name == fud.fileName)?.downloadFileURI;
              }
            })
            this.submitData();
          } else {
            if (!this.authService.checkInvalidResponse(result)) {
              this.toast.error(result.message);
            }
          }
        }, error => {
          this.toast.error(error.message);
        })
      } else {
        this.fileUploaded = this.fileUploaded.filter((item) => item.fileURL !== null);
        this.submitData();
      }
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields));
    }
  }

  submitData() {
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    //
    // if (this.selectedScope === 'OUTPLAN') {
    //   data["Fields"] = this.selectionDataLayer;
    // }
    if (!data["Fields"]) data["Fields"] = this.selectionDataLayer;
    data["Code"] = this.baseEntData.businessCode;
    data["Name"] = this.baseEntData.name;

    let fileUploadData = [];
    for (let item of this.fileUploaded) {
      let itemFile = {
        "InspectionCode": data["Code"],
        "FileName": item.fileName,
        "Name": item.name,
        "FileSize": item.fileSize.toString(),
        "FileType": this.inspectionFileType,
        "FileURL": item.fileURL
      };
      fileUploadData.push(itemFile);
    }
    data["Files"] = fileUploadData;
    if (this._isCreateExtened) this.createExtend(data)
    else this.updateExtend(this._data.id, data);

    if (this._returnData['InspectionScope']) {
      delete this._returnData['InspectionScope'];
    }
  }

  submit() {
    this.handleSubmit();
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
}
