import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { FormioForm } from '@formio/angular';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportFormService } from '../../../shared/services/report-form.service';
import { ReportManagementService } from '../../../shared/services/report-management.service';
import { ReportPublicationService } from '@app/pages/report-form-v2/shared/services/report-publication.service';

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent implements OnInit {
  //#region Binding

  @ViewChild('fileInfoScanChild') _uploadFileScan: FileUploadModalComponent;
  @ViewChild('fileInfoPdfChild') _uploadFilePdf: FileUploadModalComponent;

  @Input() enterprises: any[];
  @Input() reportFormTemplateId: string;
  @Input() set reportFormTemplateCode(value: string) {
    if (value) this._loadFormSubmissionData(value);
  }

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
  formTemplate: string;
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];

  tabIndex = 0;

  businessCode: string;
  baseEntData: any;
  businessReportData: any;
  form: FormioForm = {
    components: [],
  };
  formSubmissionData = [];

  reportFileType: string = 'ESRReportAttachFile';
  fileScanUpload: File[] = [];
  fileScanUploaded: FilesUploadModelV2[] = [];
  filePDFUpload: File[] = [];
  filePDFUploaded: FilesUploadModelV2[] = [];
  isNewFileScan: boolean = false;
  isNewFilePDF: boolean = false;
  isViewerStatus: boolean = false;
  displayModal = false;

  items = [
    {
      label: 'Xuất Word (.docx)',
      icon: 'pi pi-file',
      command: () => {
        this.aggregateDownloadFile('doc');
      },
    },
    {
      label: 'Xuất Excel (.xlsx)',
      icon: 'pi pi-file-excel',
      command: () => {
        this.aggregateDownloadFile('excel');
      },
    },
    {
      label: 'Xuất PDF (.pdf)',
      icon: 'pi pi-file-pdf',
      command: () => {
        this.aggregateDownloadFile('pdf');
      },
    },
  ];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _reportManagementService: ReportManagementService,
    private _reportFormService: ReportFormService,
    private _reportPublicationService: ReportPublicationService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
      if (this.dataId) this._loadData(this.dataId);
    });

    this._activatedRoute.queryParams.subscribe((queryParams) => {
      // this.businessCode = queryParams.businessCode;
      // this.reportFormTemplateCode = queryParams.reportFormTemplateCode;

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

  handleOpenDetailModal(enterprise) {
    const enterpriseId = enterprise.id;
    const enterpriseCode = enterprise.code;
    const objClassCode = enterprise.objClasses?.[0]?.code;
    this.displayModal = true;

    this._loadData(this.reportFormTemplateId);
    this._loadBusinessData(enterpriseCode);
    this._loadBusinessReportData(this.reportFormTemplateCode, objClassCode);
    this._loadAttachFile();

    try {
      const formTemplate = localStorage.getItem('formTemplate');
      this.form = formTemplate ? JSON.parse(formTemplate) : this.form;
    } catch (error) {}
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

  aggregateDownloadFile(type) {}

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

  private _loadAttachFile() {
    this._reportFormService
      .getReportAttachFile(this.reportFormTemplateCode, this.businessCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let getFileValue = (item) => {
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
            for (let item of result.data) {
              let fileInfo = getFileValue(item);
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

  private _loadFormSubmissionData(reportFormTemplateCode: string) {
    this._reportFormService
      .getReportFormSubmission(reportFormTemplateCode, '')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.formSubmissionData = result.data;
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

  getSubmittedEnterprise() {
    return (
      this.enterprises.filter((enterprise) => enterprise.status?.code === 1) ??
      []
    );
  }

  //#endregion
}
