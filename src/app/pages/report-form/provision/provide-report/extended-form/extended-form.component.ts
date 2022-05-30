import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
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

@Component({
  selector: 'app-extended-form',
  templateUrl: './extended-form.component.html',
  styleUrls: ['./extended-form.component.scss']
})
export class ExtendedFormComponent implements OnInit {
  @ViewChild("fileInfoScanChild") _uploadFileScan: FileUploadModalComponent;
  @ViewChild("fileInfoPdfChild") _uploadFilePdf: FileUploadModalComponent;
  _returnData: object = {};
  currentObjFields: ReportFormFieldsModel[] = [];
  dataId: string = "";
  reportFormTemplateCode: string = "";

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  reportFileType: string = "ESRReportAttachFile";
  fileInfoWord: FilesUploadModel[] = [];
  fileInfoPDF: FilesUploadModel[] = [];

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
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
    })
  }
  baseEntData: BaseEntModel = new BaseEntModel;


  ngOnInit(): void {
    this.loadData();
  }

  setData(data) {
    this.baseEntData = data;
  }

  back() {
    this.basicService.backToPreviousPage(`report-form/provision`);
  }

  openUploadFileScan() {
    let modalTitle = "Tải tập tin scan";
    let title = "";
    let subTitle = "";
    this._uploadFileScan.open(modalTitle, title, subTitle);
  }

  openUploadFilePdf() {
    let modalTitle = "Tải tập tin pdf";
    let title = "";
    let subTitle = "";
    this._uploadFilePdf.open(modalTitle, title, subTitle);
  }

  loadData() {
    this.reportFormService.getReportForm(this.reportFormTemplateCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjFields = result.data.map(element => {
          const extra = JSON.parse(element.extra);
          element.componentUI = element.componentUI.code;
          element.dataType = element.dataType.name;
          element.maxValue = element.maxSize;
          element.minValue = element.minSize;
          element.fieldSize = extra.fieldSize;
          return element;
        });
        this.filterNotInputFields();
        result.data.forEach(element => {
          const extra = JSON.parse(element.extra);
          this._returnData[element.code].componentUI = this._returnData[element.code].componentUi;
          this._returnData[element.code].required = element.required;
          this._returnData[element.code].maxSize = this.convertToNumber(element.maxValue);
          this._returnData[element.code].minSize = this.convertToNumber(element.minValue);
          this._returnData[element.code].seqNum = this.convertToNumber(element.seqNum);
          this._returnData[element.code].note = element.note;
          this._returnData[element.code].fieldSize = extra.fieldSize;
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  updateWordURL($event) {
    console.log("updateWordURL", $event);
    this.fileInfoWord = [...$event];
  }

  updatePdfURL($event) {
    console.log("updatePdfURL", $event);
    this.fileInfoPDF = [...$event];
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing({}, true, this.currentObjFields, [], true);
  }

  convertToNumber(value) {
    return !isNaN(Number(value)) ? Number(value) : undefined;
  }

  onSubmit(event) {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    const postData = {
      "objClassITDCode": this.baseEntData.objClass.code,
      "businessCode": this.baseEntData.businessCode,
      "reportTemplateCode": this.reportFormTemplateCode,
      "ESRReportDatas": []
    }
    for (const [key, value] of Object.entries(data)) {
      postData.ESRReportDatas.push({
        "objClassITDCode": this.baseEntData.objClass.code,
        "businessCode": this.baseEntData.businessCode,
        "reportTemplateCode": this.reportFormTemplateCode,
        "reportDesignCode": key,
        "value": value
      });
    }
    this.create(postData);

  }

  create(data) {
    this.reportFormService.updateReportForm(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_update_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}
