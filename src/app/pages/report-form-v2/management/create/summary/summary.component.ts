import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { FormioForm } from '@formio/angular';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportFormService } from '../../../shared/services/report-form.service';
import { ReportManagementService } from '../../../shared/services/report-management.service';

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent implements OnInit {
  displayModal = false;
  enterprises: any[];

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

  ngOnInit() {
    this.enterprises = [
      {
        id: 'dcda9c3e-d49c-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000105',
        name: 'Chợ Bình Khê',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: 'dcda9c40-d49c-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b9b2-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000102',
        name: 'Chợ Đông Hải',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '83c740ab-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8477c0b1-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000104',
        name: 'Chợ Yên Lập',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '847a3771-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '83c740ad-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000103',
        name: 'Chợ Cửa Lục',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8477c0b0-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b98a-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000086',
        name: 'Chợ Cái Rồng',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b98c-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b9ac-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000099',
        name: 'Chợ Vân Đồn',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '83c740a2-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '83c74094-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000093',
        name: 'Chợ Cẩm Phả',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b99c-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '83c74088-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000089',
        name: 'Chợ Hòn Gai',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b994-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '83c74085-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000088',
        name: 'Chợ Cửa Ông',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b992-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b9ab-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000098',
        name: 'Chợ Hoành Bồ',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '83c7409e-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b996-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000090',
        name: 'Chợ Uông Bí',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '83c7408b-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b9a1-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000095',
        name: 'Chợ Tiên Yên',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b9a3-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b986-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000085',
        name: 'Chợ Hạ Long 1',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b988-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '4cbe77c0-fcb4-11f0-985b-0fb83ca9961e',
        code: 'MARKET00000107',
        name: 'TEST_00001',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '4cbe77c2-fcb4-11f0-985b-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b9b1-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000101',
        name: 'Chợ Hải Hà',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '83c740a7-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '3548255e-e531-11f0-985b-0fb83ca9961e',
        code: 'MARKET00000106',
        name: 'Chợ mới',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '391ce9da-e531-11f0-985b-0fb83ca9961e',
          },
        ],
      },
      {
        id: '83c74096-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000094',
        name: 'Chợ Quảng Yên',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b99f-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '83c7409b-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000097',
        name: 'Chợ Đông Triều',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b9a9-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b98f-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000087',
        name: 'Chợ Móng Cái',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '83c74083-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b999-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000092',
        name: 'Chợ Bình Liêu',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b99a-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b9a6-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000096',
        name: 'Chợ Ba Chẽ',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '83c74099-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '83c740a4-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000100',
        name: 'Chợ Cô Tô',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '8354b9af-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
      {
        id: '8354b998-cf53-11f0-985a-0fb83ca9961e',
        code: 'MARKET00000091',
        name: 'Chợ Đầm Hà',
        submitDate: '27/02/2026',
        amount: 643242,
        revenue: 500332,
        objClasses: [
          {
            code: 'Market',
            name: 'Chợ',
            id: '5cbc5138-40ee-4432-ada4-08d92f05ec5a',
            targetObjectId: '83c7408e-cf53-11f0-985a-0fb83ca9961e',
          },
        ],
      },
    ];

    this.calculateAmountTotal();
    this.calculateAvenueTotal();
  }

  calculateAmountTotal(value?: any[]) {
    let total = 0;
    for (let sale of value ?? this.enterprises) {
      total += sale.amount;
    }
    return total;
  }

  calculateAvenueTotal(value?: any[]) {
    let total = 0;
    for (let sale of value ?? this.enterprises) {
      total += sale.revenue;
    }
    return total;
  }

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

  //#region Binding

  @ViewChild('fileInfoScanChild') _uploadFileScan: FileUploadModalComponent;
  @ViewChild('fileInfoPdfChild') _uploadFilePdf: FileUploadModalComponent;

  @Input() reportFormTemplateId: string;
  @Input() reportFormTemplateCode: string;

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

  reportFileType: string = 'ESRReportAttachFile';
  fileScanUpload: File[] = [];
  fileScanUploaded: FilesUploadModelV2[] = [];
  filePDFUpload: File[] = [];
  filePDFUploaded: FilesUploadModelV2[] = [];
  isNewFileScan: boolean = false;
  isNewFilePDF: boolean = false;
  isViewerStatus: boolean = false;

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

    try {
      const formTemplate = localStorage.getItem('formTemplate');
      this.form = formTemplate ? JSON.parse(formTemplate) : this.form;
    } catch (error) {}
  }

  //#endregion

  //#region Hooks

  //#endregion

  //#region Events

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

  //#endregion
}
