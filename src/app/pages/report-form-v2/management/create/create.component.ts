import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ReportManagementService } from '../../shared/services/report-management.service';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { tap } from 'rxjs/operators';
import { DatePipe } from '@angular/common';
import { ReportPublicationService } from '../../shared/services/report-publication.service';
import { EnterpriseComponent } from './enterprise/enterprise.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Binding

  @ViewChild(EnterpriseComponent) _enterpriseComponent: EnterpriseComponent;
  @ViewChild('fileInfoExcelChild') _uploadFileExcel: FileUploadModalComponent;
  @ViewChild('fileInfoWordChild') _uploadFileWord: FileUploadModalComponent;

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  objClassCode: string = 'ESRReportTemplate';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];
  reportFileType: string = 'ESRReportTemplate';

  isCreatePage: boolean = true;
  isSubmitting: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  listStatus: any[] = [];

  minDate: Date = new Date();
  dataId: string = '';
  name: string;
  code: string;
  description: string;
  dueDate: Date;
  selectedStatus: string = '';
  showingData: any;
  formTemplate: string;
  fileExcelUpload: File[] = [];
  fileExcelUploaded: FilesUploadModelV2[] = [];
  fileWordUpload: File[] = [];
  fileWordUploaded: FilesUploadModelV2[] = [];

  tabIndex = 0;
  isLock = false;

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _fieldsService: FieldsService,
    private _translateService: TranslateService,
    private _reportManagementService: ReportManagementService,
    private _reportPublicationService: ReportPublicationService,
    private _datePipe: DatePipe
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
      if (this.dataId) this._loadData(this.dataId);
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this.checkPageType();
  }

  //#endregion

  //#region Events

  handleBack() {
    this._basicService.backToPreviousPage(`report-form-v2/management`);
  }

  handleOpenUploadFileExcel() {
    let modalTitle = 'Tải tập tin mẫu Excel';
    let title = '';
    let subTitle = '';
    this._uploadFileExcel.open(modalTitle, title, subTitle);
  }

  handleOpenUploadFileWord() {
    let modalTitle = 'Tải tập tin mẫu Word';
    let title = '';
    let subTitle = '';
    this._uploadFileWord.open(modalTitle, title, subTitle);
  }

  handleUpdateExcelFile($event) {
    this.fileExcelUpload = [...$event.fileUpload];
    this.fileExcelUploaded = [...$event.fileUploaded];
  }

  handleUpdateWordFile($event) {
    this.fileWordUpload = [...$event.fileUpload];
    this.fileWordUploaded = [...$event.fileUploaded];
  }

  async handleSubmit() {
    if (!this.code || !this.name) {
      this._toastrService.error('Mã và tên biểu mẫu không được để trống');
      this.tabIndex = 0;
      return;
    }

    this.isSubmitting = true;
    if (this.fileExcelUpload.length > 0) await this._uploadExcel();
    if (this.fileWordUpload.length > 0) await this._uploadWord();

    const data = this.summaryData();
    if (this.isCreatePage) this._create(data);
    else this._update(this.dataId, data);
  }

  handleChangeForm($event) {
    this.formTemplate = $event;
  }

  handleUpdateEnterprise(data) {
    this._createEnterprisePublic(data);
  }

  //#endregion

  //#region Remote

  private _loadObjFields() {
    this._mainService
      .getListObjFields(this.objClassCode, this.subCode, '')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.objFields = result.data;
            const dataStatustmp = this.objFields.find(
              (x) => x.code === 'Status'
            );
            this._loadStatusData(dataStatustmp.apiURL);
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

  private _loadStatusData(apiUrl) {
    this._fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe((rs) => {
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.listStatus = result.data;
        this.selectedStatus = this.selectedStatus ?? this.listStatus[0]?.id;
      }
    });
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
            this.fileExcelUploaded.push({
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
            this.fileWordUploaded.push({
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
          // this.isLock = this.showingData.status.code === '1';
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

  private _create(data) {
    this._reportManagementService.createReportTemplate(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('inspection-plan-create_success')
          );
          this.dataId = result.data.id;
          const publicEnterprise =
            this._enterpriseComponent?.getPublicEnterprise(result.data);
          if (publicEnterprise) this._createEnterprisePublic(publicEnterprise);
          this.handleBack();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.isSubmitting = false;
      }
    );
  }

  private _update(id: string, data) {
    this._reportManagementService.editReportTemplate(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('inspection-plan-update_success')
          );
          const publicEnterprise =
            this._enterpriseComponent?.getPublicEnterprise(result.data);
          if (publicEnterprise) this._createEnterprisePublic(publicEnterprise);
          this.handleBack();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.isSubmitting = false;
      }
    );
  }

  private async _uploadWord() {
    const resultWord = await this._reportManagementService
      .uploadFile(this.fileWordUpload, this.reportFileType)
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result?.code !== 0) {
            this._toastrService.error(
              this._translateService.instant(result?.message)
            );
          }
        })
      )
      .toPromise();
    this.fileWordUploaded.forEach((fud) => {
      if (!fud.fileURL) {
        fud.fileURL = resultWord['data'].find(
          (rf) => rf.name == fud.fileName
        )?.downloadFileURI;
      }
    });
  }

  private async _uploadExcel() {
    const resultExcel = await this._reportManagementService
      .uploadFile(this.fileExcelUpload, this.reportFileType)
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result?.code !== 0) {
            this._toastrService.error(
              this._translateService.instant(result?.message)
            );
          }
        })
      )
      .toPromise();
    this.fileExcelUploaded.forEach((fud) => {
      if (!fud.fileURL) {
        fud.fileURL = resultExcel['data'].find(
          (rf) => rf.name == fud.fileName
        )?.downloadFileURI;
      }
    });
  }

  private _createEnterprisePublic(data) {
    this._reportPublicationService.createMultiEnterprisePublic(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._loadData(this.dataId);
          this._toastrService.success(
            this._translateService.instant('global_confirm_success')
          );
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

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
    } else {
      this.isCreatePage = true;
    }
    this._loadObjFields();
  }

  summaryData() {
    localStorage.setItem('formTemplate', this.formTemplate);
    const data = {
      code: this.code,
      name: this.name,
      description: this.description,
      formTemplate: this.formTemplate,
      dueDate: !this.dueDate
        ? undefined
        : this._datePipe.transform(this.dueDate, 'yyyy-MM-dd'),
      status: this.listStatus?.find(
        (status) => status.id === this.selectedStatus
      ),
      excelTemplateURL:
        this.fileExcelUploaded.length > 0
          ? this.fileExcelUploaded[0].fileURL
          : '',
      wordTemplateURL:
        this.fileWordUploaded.length > 0
          ? this.fileWordUploaded[0].fileURL
          : '',
      applyFields: [
        'description',
        'dueDate',
        'excelTemplateURL',
        'wordTemplateURL',
        'formTemplate',
      ],
    };
    return data;
  }

  //#endregion
}
