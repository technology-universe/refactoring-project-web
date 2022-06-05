import { Component, ElementRef, OnInit, ViewChild, AfterViewChecked } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { ReportFormFieldsModel } from '@app/pages/report-form/shared/models/report-form.model';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { ReportManagementService } from '@app/pages/report-form/shared/services/report-management.service';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { BaseEntModel } from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

const REPORT_FILE_PDF = "ReportDataDigital";
const REPORT_FILE_SCAN = "ReportDataText";

@Component({
  selector: 'app-extended-form',
  templateUrl: './extended-form.component.html',
  styleUrls: ['./extended-form.component.scss']
})
export class ExtendedFormComponent implements OnInit, AfterViewChecked {
  @ViewChild("fileInfoScanChild") _uploadFileScan: FileUploadModalComponent;
  @ViewChild("fileInfoPdfChild") _uploadFilePdf: FileUploadModalComponent;
  @ViewChild("formInput") _formInput: ElementRef<HTMLElement>;
  _returnData: object = {};
  currentObjFields: ReportFormFieldsModel[] = [];
  dataId: string = "";
  reportFormTemplateCode: string = "";
  businessCode: string = "";
  isDisabledForm: boolean = true;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  baseEntData: BaseEntModel = new BaseEntModel;
  reportFileType: string = "ESRReportAttachFile";
  fileInfoScan: FilesUploadModel[] = [];
  fileInfoPDF: FilesUploadModel[] = [];
  dataSourceStore = [];

  isEditorStatus: boolean = false;
  isViewerStatus: boolean = false;

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private fieldsService: FieldsService,
    public translate: TranslateService,
    public toast: ToastrService,
    public basicService: BasicService,
    public reportFormService: ReportFormService,
    public reportManagementService: ReportManagementService,
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
    })

    this.activatedRoute.queryParams.subscribe(params => {
      this.reportFormTemplateCode = params.reportFormTemplateCode;
      this.businessCode = params.businessCode;
    })
  }

  ngOnInit(): void {
    this.loadData();
    this.loadAttachFile();
    this.getReportAssignmentData();
  }

  getReportAssignmentData() {
    this.reportFormService.getReportAssignmentById(this.dataId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (result.data.status.code === '0') { // soạn thảo
          this.isViewerStatus = false;
          this.isEditorStatus = true;
        } else {
          this.isViewerStatus = true;
          this.isEditorStatus = false;
        } 
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadAttachFile() {
    this.reportFormService.getReportAttachFile(this.reportFormTemplateCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let getFileValue = (item) => {
          return {
            id: item.id,
            downloadFileURI: item.fileURL,
            fileName: item.fileName,
            type: item.fileType,
            fileSize: item.fileSize,
            name: item.name
          }
        };
        for (let item of result.data) {
          let fileInfo = getFileValue(item);
          if (item.type.code === REPORT_FILE_SCAN) {
            this.fileInfoScan.push(fileInfo);
          }
          if (item.type.code === REPORT_FILE_PDF) {
            this.fileInfoPDF.push(fileInfo);
          }
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  ngAfterViewChecked() {    
    this.disableForm(this.isDisabledForm);
  }

  setData(data) {
    this.baseEntData = data;
  }

  back() {
    this.basicService.backToPreviousPage(`report-form/provision`);
  }

  openUploadFileScan() {
    let modalTitle = "Tập tin scan";
    let title = "";
    let subTitle = "";
    this._uploadFileScan.open(modalTitle, title, subTitle);
  }

  openUploadFilePdf() {
    let modalTitle = "Tập tin pdf";
    let title = "";
    let subTitle = "";
    this._uploadFilePdf.open(modalTitle, title, subTitle);
  }

  loadData() {
    this.reportFormService.getReportForm(this.reportFormTemplateCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjFields = result.data.map(element => {
          const newElement = { ...element };
          const extra = JSON.parse(element.extra);
          newElement.componentUI = element.componentUI.code;
          newElement.dataType = element.dataType.name;
          newElement.maxValue = element.maxSize;
          newElement.minValue = element.minSize;
          newElement.fieldSize = extra.fieldSize;
          return newElement;
        });
        this.filterNotInputFields();
        result.data.forEach(element => {
          const extra = JSON.parse(element.extra);
          this._returnData[element.code].componentUI = this._returnData[element.code].componentUi;
          this._returnData[element.code].dataType = element.dataType.name;
          this._returnData[element.code].required = element.required;
          this._returnData[element.code].maxSize = this.convertToNumber(element.maxValue);
          this._returnData[element.code].minSize = this.convertToNumber(element.minValue);
          this._returnData[element.code].seqNum = this.convertToNumber(element.seqNum);
          this._returnData[element.code].note = extra.note;
          this._returnData[element.code].fieldSize = extra.fieldSize;
          this._returnData[element.code].dataSourceApi = extra.dataSourceApi;
          this._returnData[element.code].dataSourceCode = extra.dataSourceCode;
          this._returnData[element.code].dataSourceCodeL1 = extra.dataSourceCodeL1;
          this._returnData[element.code].dataSourceApiL1 = extra.dataSourceApiL1;
          this._returnData[element.code].dataSourceCustom = extra.dataSourceCustom;
          this._returnData[element.code].apiUrl = extra.dataSourceApi;

          this.getDataSource(extra.dataSourceApi);
          this.getDataSource(extra.dataSourceApiL1);
        });

        this.reportFormService.getReportFormData(this.reportFormTemplateCode, this.businessCode).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            result.data.forEach(element => {
              try {
                const json = JSON.parse(element.value);
                if (this._returnData[element.reportDesignCode].componentUI === 'Combobox(SingleChoice)') {
                  this._returnData[element.reportDesignCode].value = json;
                } else if (this._returnData[element.reportDesignCode].componentUI === 'Combobox(MultiChoice)') {
                  this._returnData[element.reportDesignCode].value = json.map(ele => ele.code);
                } else {
                  this._returnData[element.reportDesignCode].value = json;
                }
              } catch (error) {
                this._returnData[element.reportDesignCode].value = element.value;
              }
            });
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.message);
        })
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  updateScanURL($event) {
    this.deleteReportAttachFile(this.fileInfoScan);
    this.fileInfoScan = [...$event];
  }

  deleteScanURL($event) {
    this.deleteReportAttachFile($event);
  }

  updatePdfURL($event) {
    this.deleteReportAttachFile(this.fileInfoPDF);
    this.fileInfoPDF = [...$event];
  }

  deletePdfURL($event) {
    this.deleteReportAttachFile($event);
  }

  deleteReportAttachFile(fileList) {
    if (fileList.length === 0) return;
    if (!fileList[0].id) return;

    this.reportFormService.deleteReportAttachFile(fileList[0].id).subscribe((rs) => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        // this.toast.success(result.message);
        // this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing({}, true, this.currentObjFields, [], true);
  }

  convertToNumber(value) {
    return !isNaN(Number(value)) ? Number(value) : undefined;
  }

  onCancel() {
    this.updateReportAssignment('2').then((rs) => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(result.message);
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onSubmit() {
    Promise.all([
      this.create(),
      this.updateReportAssignment('1'),
      ...this.uploadAttachFile()
    ]).then((response) => {
      let successAll = true;
      for (let rs of response) {
        if (rs) continue;
        let result = rs as ApiReturnModel;
        if (result?.code == 0) {
          // this.toast.success(result.message);
        } else {
          successAll = false;
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }
      if (successAll) {
        this.toast.success(this.translate.instant("global_create_success"));
        this.back();
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onUpdate() {
    Promise.all([
      this.create(),
      ...this.uploadAttachFile()
    ]).then((response) => {
      let successAll = true;
      for (let rs of response) {
        if (rs) continue;
        let result = rs as ApiReturnModel;
        if (result?.code == 0) {
          // this.toast.success(result.message);
        } else {
          successAll = false;
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }
      if (successAll) {
        this.toast.success(this.translate.instant("global_create_success"));
        this.back();
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  create() {
    if (this.isDisabledForm) {
      this.toast.error("Vui lòng chuyển trạng thái chỉnh sửa");
      return;
    }

    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObjectReportForm(this._returnData);
      const postData = {
        "objClassITDCode": this.baseEntData.objClass.code,
        "businessCode": this.baseEntData.businessCode,
        "reportTemplateCode": this.reportFormTemplateCode,
        "ESRReportDatas": []
      };
  
      for (const [key, value] of Object.entries(data)) {
        postData.ESRReportDatas.push({
          "objClassITDCode": this.baseEntData.objClass.code,
          "businessCode": this.baseEntData.businessCode,
          "reportTemplateCode": this.reportFormTemplateCode,
          "reportDesignCode": key,
          "value": typeof value === 'string' ? value : (value !== null ? JSON.stringify(value) : undefined),
        });
      }
  
      return this.reportFormService.createReportFormData(postData).toPromise();
      
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
      return;
    }
  }

  uploadAttachFile() {
    let bodyData = {
      "objClassITDCode": this.baseEntData.objClass.code,
      "businessCode": this.baseEntData.businessCode,
      "reportTemplateCode": this.reportFormTemplateCode,
      "type": {
        "code": "",
        "name": "pdf",
        "objClass": "ESRReportAttachFileType"
      }
    };
    let getFileInfo = (fileInfo: FilesUploadModel) => {
      return {
        "name": fileInfo.name,
        "fileName": fileInfo.fileName,
        "fileType": this.reportFileType,
        "fileSize": fileInfo.fileSize.toString(),
        "fileURL": fileInfo.downloadFileURI
      }
    };
    let responseUploadList = [];
    let updateAttachFile = (fileInfoList, typeCode) => {
      if (fileInfoList.length > 0) {
        this.deleteReportAttachFile(fileInfoList);
        bodyData["type"].code = typeCode;
        bodyData = Object.assign(bodyData, getFileInfo(fileInfoList[0]));
        let promsieScran = this.reportFormService.reportAttachFile(bodyData).toPromise();
        responseUploadList.push(promsieScran);
      }
    };
    updateAttachFile(this.fileInfoScan, REPORT_FILE_SCAN);
    updateAttachFile(this.fileInfoPDF, REPORT_FILE_PDF);
    
    if (this.fileInfoPDF.length === 0 && this.fileInfoScan.length === 0) return [];
    return responseUploadList;
  }

  updateReportAssignment(code: string) {
    // code: 1. xác nhận.  code: 2. từ chối.
    let bodyData = {
      "status": {
        "code": code
      }
    };
    return this.reportFormService.updateReportAssignment(this.dataId, bodyData).toPromise();
  }

  async getDataSource(url: string) {
    if (!url) return;

    const dataSource = this.dataSourceStore.find(element => element.url === url);
    if (dataSource?.data) return dataSource;

    const result = await this.fieldsService.getSelectboxForPopupEditor(url).toPromise();    
    if (result['code'] !== 0) return;
    
    this.dataSourceStore.push({
      url: url,
      data: result['data'],
    });
  }

  disableForm(disabled: boolean) {
    const elements = (this._formInput.nativeElement as any).elements;    
    for (var i = 0, len = elements.length; i < len; ++i) {
      elements[i].disabled = disabled;
    }
  }
}
