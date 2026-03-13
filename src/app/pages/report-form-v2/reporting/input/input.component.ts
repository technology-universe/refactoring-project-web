import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ReportManagementService } from '../../shared/services/report-management.service';
import { tap } from 'rxjs/operators';
import { DatePipe } from '@angular/common';
import { FormioComponent, FormioForm } from '@formio/angular';
import { ReportFormService } from '../../shared/services/report-form.service';

@Component({
  selector: 'app-input',
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.scss'],
})
export class InputComponent implements OnInit {
  //#region Binding

  @ViewChild('fileInfoChild') _uploadFileComponent: FileUploadModalComponent;
  @ViewChild('fileInfoScanChild') _uploadFileScan: FileUploadModalComponent;
  @ViewChild('fileInfoPdfChild') _uploadFilePdf: FileUploadModalComponent;

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  REPORT_FILE_PDF = 'ReportDataDigital';
  REPORT_FILE_SCAN = 'ReportDataText';

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  objClassCode: string = 'ESRReportTemplate';
  subCode: string = '';
  set error(value: any) {
    if (value) this.tabIndex = 1;
    this._error = value;
  }
  get error() {
    return this._error;
  }
  _error: any;

  isSubmitting: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  minDate: Date = new Date();
  dataId: string = '';
  name: string;
  code: string;
  description: string;
  dueDate: Date;
  selectedStatus: string = '';
  showingData: any;
  formSubmissionData: any;
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];

  tabIndex = 0;

  businessCode: string;
  reportFormTemplateCode: string;
  baseEntData: any;
  businessReportData: any;
  form: FormioForm = {
    components: [],
  };

  reportFileType: string = 'ESRReportAttachFile';
  fileScanUpload: File[] = [];
  fileScanUploaded: FilesUploadModelV2[] = [];
  filePDFUpload: File[] = [];
  filePDFUploaded: FilesUploadModelV2[] = [];
  isNewFileScan: boolean = false;
  isNewFilePDF: boolean = false;
  isViewerStatus: boolean = false;
  isSend: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _reportManagementService: ReportManagementService,
    private _reportFormService: ReportFormService,
    private _datePipe: DatePipe
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
      if (this.dataId) this._loadData(this.dataId);
    });

    this._activatedRoute.queryParams.subscribe((queryParams) => {
      this.businessCode = queryParams.businessCode;
      this.reportFormTemplateCode = queryParams.reportFormTemplateCode;

      if (this.businessCode) this._loadBusinessData(this.businessCode);
      if (this.reportFormTemplateCode && this.businessCode) {
        this._loadBusinessReportData(
          this.reportFormTemplateCode,
          this.businessCode
        );
        this._loadAttachFile();
      }
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {}

  //#endregion

  //#region Events

  handleBack() {
    this._basicService.backToPreviousPage(`report-form-v2/management`);
  }

  handleOpenUploadFile() {
    const modalTitle = 'Xem văn bản đinh kèm';
    const title = '';
    const subTitle = '';
    this._uploadFileComponent.open(modalTitle, title, subTitle);
  }

  handleChangeForm($event) {
    this.form = $event;
  }

  handleOpenUploadFileScan() {
    const modalTitle = 'Tập tin scan';
    const title = '';
    const subTitle = '';
    this._uploadFileScan.open(modalTitle, title, subTitle);
  }

  handleOpenUploadFilePdf() {
    const modalTitle = 'Tập tin pdf';
    const title = '';
    const subTitle = '';
    this._uploadFilePdf.open(modalTitle, title, subTitle);
  }

  handleSubmitUpdateScanURL($event) {
    if ($event.fileUploaded.length === 0) {
      this.isNewFileScan = false;
      this._deleteReportAttachFile(this.fileScanUploaded, (result) => {});
    } else {
      this.isNewFileScan = true;
    }
    this.fileScanUpload = [...$event.fileUpload];
    this.fileScanUploaded = [...$event.fileUploaded];
  }

  handleSubmitUpdatePdfURL($event) {
    if ($event.fileUploaded.length === 0) {
      this.isNewFilePDF = false;
      this._deleteReportAttachFile(this.filePDFUploaded, (result) => {});
    } else {
      this.isNewFilePDF = true;
    }
    this.filePDFUpload = [...$event.fileUpload];
    this.filePDFUploaded = [...$event.fileUploaded];
  }

  handleSubmit(submission: any) {
    if (!this.isSend) {
      const apis = [
        // this._createFormData(),
        this._submitFormData(submission),
        this._uploadFile(
          this.fileScanUpload,
          this.fileScanUploaded,
          this.REPORT_FILE_SCAN
        ),
        this._uploadFile(
          this.filePDFUpload,
          this.filePDFUploaded,
          this.REPORT_FILE_PDF
        ),
      ];

      this.isSubmitting = true;

      Promise.all(apis).then(
        (response) => {
          this.isSubmitting = false;
          let successAll = true;
          for (const rs of response) {
            if (!rs) continue;
            const result = rs as ApiReturnModel;
            if (result?.code !== 0) {
              successAll = false;
              if (!this._authService.checkInvalidResponse(result))
                this._toastrService.error(result.message);
            }
          }
          if (successAll) {
            this._toastrService.success(
              this._translateService.instant('global_edit_success')
            );
            this.handleBack();
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
    } else {
      const apis = [
        // this._createFormData(),
        this._submitFormData(submission),
        this._uploadFile(
          this.fileScanUpload,
          this.fileScanUploaded,
          this.REPORT_FILE_SCAN
        ),
        this._uploadFile(
          this.filePDFUpload,
          this.filePDFUploaded,
          this.REPORT_FILE_PDF
        ),
        this._updateReportAssignment('1'),
      ];

      this.isSubmitting = true;

      Promise.all(apis).then(
        (response) => {
          this.isSubmitting = false;
          let successAll = true;
          for (const rs of response) {
            if (!rs) continue;
            const result = rs as ApiReturnModel;
            if (result?.code !== 0) {
              successAll = false;
              if (!this._authService.checkInvalidResponse(result))
                this._toastrService.error(result.message);
            }
          }
          if (successAll) {
            this._toastrService.success(
              this._translateService.instant(
                'business-report-successful_submission'
              )
            );
            this.handleBack();
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
    }
  }

  handleUpdate(formIO: FormioComponent) {
    this.isSend = false;
    formIO.formio?.submit();
  }

  handleSend(formIO: FormioComponent) {
    this.isSend = true;
    formIO.formio?.submit();
  }

  //#endregion

  //#region Remote

  private _loadBusinessData(businessCode: string) {
    this._reportManagementService
      .getEnterpriseByBussinessCode(businessCode)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.baseEntData = result.data;
            this._loadFormSubmissionData();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadBusinessReportData(
    reportTemplateCode: string,
    businessCode: string
  ) {
    this._reportFormService
      .getReportAssignment(reportTemplateCode, businessCode)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.businessReportData = result.data?.[0];
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadFormSubmissionData() {
    this._reportFormService
      .getReportFormSubmission(this.reportFormTemplateCode, this.baseEntData.id)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.formSubmissionData = result.data?.[0]?.formData
              ? {
                  data: result.data?.[0]?.formData,
                }
              : undefined;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadData(id: string) {
    this._reportManagementService.getReportTemplateById(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.showingData = result.data;
          if (
            this.showingData.excelTemplateURL &&
            this.showingData.excelTemplateURL !== ''
          ) {
            this.fileUploaded.push({
              downloadFileURI: this.showingData.excelTemplateURL,
              fileURL: this.showingData.excelTemplateURL,
              fileName: this.showingData.excelTemplateURL,
              name: this.showingData.excelTemplateURL,
              type: '',
              fileSize: '',
            });
          }
          if (
            this.showingData.wordTemplateURL &&
            this.showingData.wordTemplateURL !== ''
          ) {
            this.fileUploaded.push({
              downloadFileURI: this.showingData.wordTemplateURL,
              fileURL: this.showingData.wordTemplateURL,
              fileName: this.showingData.wordTemplateURL,
              name: this.showingData.wordTemplateURL,
              type: '',
              fileSize: '',
            });
          }
          this.selectedStatus = this.showingData.status.id;
          this.code = this.showingData.code;
          this.name = this.showingData.name;
          this.description = this.showingData.description;
          this.form = this.showingData.formioSchema;
          this.dueDate = this.showingData.dueDate
            ? new Date(this.showingData.dueDate)
            : undefined;
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _deleteReportAttachFile(fileList, callbackSuccess) {
    for (const item of fileList) {
      // fileList has only lenght = 1
      if (item.id) {
        this._reportFormService.deleteReportAttachFile(item.id).subscribe(
          (rs) => {
            const result = rs as ApiReturnModel;
            if (result.code === 0) {
              callbackSuccess(result);
            } else {
              if (!this._authService.checkInvalidResponse(result))
                this._toastrService.error(result.message);
            }
          },
          (error) => {
            this._toastrService.error(error.message);
          }
        );
      }
    }
  }

  private _uploadFile(fileUpload, fileUploaded, fileTypeCode) {
    if (fileUpload.length > 0) {
      const resultScan = this._reportManagementService
        .uploadFile(fileUpload, this.reportFileType)
        .pipe(
          tap((response) => {
            const result = response as ApiReturnModel;
            const file = result?.data?.[0];
            if (!file) return;
            fileUploaded?.forEach((fud) => {
              if (!fud.fileURL && file.name === fud.fileName) {
                fud.fileURL = file.downloadFileURI;
              }
            });
            this._uploadAttachFile(fileTypeCode);
          })
        )
        .toPromise();
      return resultScan;
    }
    return {
      code: 0,
      message: '',
      data: '',
    } as ApiReturnModel;
  }

  private _submitFormData(submission: any) {
    const data = submission.data;
    const payload = {
      report: { code: this.reportFormTemplateCode, id: this.dataId },
      reportPublic: { id: this.baseEntData.id },
      formData: data,
    };

    return this._reportFormService
      .createReportFormSubmission(payload)
      .toPromise();
  }

  // private _createFormData() {
  //   const postData = {
  //     objClassITDCode: this.baseEntData.objClass.code,
  //     businessCode: this.baseEntData.businessCode,
  //     reportTemplateCode: this.reportFormTemplateCode,
  //     ESRReportDatas: [
  //       {
  //         objClassITDCode: this.baseEntData.objClass.code,
  //         businessCode: this.baseEntData.businessCode,
  //         reportTemplateCode: this.reportFormTemplateCode,
  //         reportDesignCode: 'applyFields',
  //       },
  //     ],
  //     formTemplateData: undefined,
  //   };

  //   return this._reportFormService.createReportFormData(postData).toPromise();
  // }

  private _uploadAttachFile(fileTypeCode) {
    let bodyData = {
      objClassITDCode: this.baseEntData.objClass.code,
      businessCode: this.baseEntData.businessCode,
      reportTemplateCode: this.reportFormTemplateCode,
      type: {
        code: '',
        name: 'pdf',
        objClass: 'ESRReportAttachFileType',
      },
    };
    const getFileInfo = (fileInfo: FilesUploadModelV2) => {
      return {
        name: fileInfo.name,
        fileName: fileInfo.fileName,
        fileType: this.reportFileType,
        fileSize: fileInfo.fileSize.toString(),
        fileURL: fileInfo.fileURL,
      };
    };
    const responseUploadList = [];
    const updateAttachFile = (isNewFile, fileInfoList, typeCode) => {
      if (isNewFile && fileInfoList.length > 0) {
        bodyData['type'].code = typeCode;
        bodyData = Object.assign(bodyData, getFileInfo(fileInfoList[0]));
        const promsieScran = this._reportFormService
          .reportAttachFile(bodyData)
          .toPromise();
        responseUploadList.push(promsieScran);
      }
    };
    if (fileTypeCode === this.REPORT_FILE_SCAN)
      updateAttachFile(
        this.isNewFileScan,
        this.fileScanUploaded,
        this.REPORT_FILE_SCAN
      );
    if (fileTypeCode === this.REPORT_FILE_PDF)
      updateAttachFile(
        this.isNewFilePDF,
        this.filePDFUploaded,
        this.REPORT_FILE_PDF
      );

    if (this.filePDFUploaded.length === 0 && this.fileScanUploaded.length === 0)
      return [];
    return responseUploadList;
  }

  private _updateReportAssignment(code: string) {
    // code: 1. xác nhận.  code: 2. từ chối.
    const bodyData = {
      status: {
        code: code,
      },
    };
    return this._reportFormService
      .updateReportAssignment(this.businessReportData.id, bodyData)
      .toPromise();
  }

  private _loadAttachFile() {
    this._reportFormService
      .getReportAttachFile(this.reportFormTemplateCode, this.businessCode)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            const getFileValue = (item) => {
              return {
                id: item.id,
                downloadFileURI: item.fileURL,
                fileURL: item.fileURL,
                fileName: item.fileName,
                type: item.fileType,
                fileSize: item.fileSize,
                name: item.name,
              };
            };
            for (const item of result.data) {
              const fileInfo = getFileValue(item);
              if (item.type.code === this.REPORT_FILE_SCAN) {
                this.fileScanUploaded.push(fileInfo);
              }
              if (item.type.code === this.REPORT_FILE_PDF) {
                this.filePDFUploaded.push(fileInfo);
              }
            }
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Operators

  isSubmitted() {
    return this.businessReportData?.status?.code !== '0';
  }

  summaryData() {
    const data = {
      code: this.code,
      name: this.name,
      description: this.description,
      formioSchema: this.form,
      dueDate: !this.dueDate
        ? undefined
        : this._datePipe.transform(this.dueDate, 'yyyy-MM-dd'),
      applyFields: ['description', 'dueDate', 'formioSchema'],
    };
    return data;
  }

  getStatusColor(statusCode: string): string {
    switch (statusCode) {
      case '0':
        return 'info';
      case '1':
        return 'success';
      case '2':
        return 'dark';

      default:
        return 'secondary';
    }
  }

  //#endregion
}
