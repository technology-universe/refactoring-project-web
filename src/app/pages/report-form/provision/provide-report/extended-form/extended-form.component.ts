import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  AfterViewChecked,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { CacheAll } from '@app/core/lib/cache';
import { Base64 } from '@app/core/lib/encode';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { FormReportDynamicComponent } from '@app/pages/report-form/reused/form-report-dynamic/form-report-dynamic.component';
import { ReportFormFieldsModel } from '@app/pages/report-form/shared/models/report-form.model';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { ReportManagementService } from '@app/pages/report-form/shared/services/report-management.service';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import {
  FilesUploadModel,
  FilesUploadModelV2,
} from '@app/reused/shared/models/reused.model';
import { FormType } from '@app/shared/enums/form-type.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { BaseEntModel, ObjClassModel } from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { of, throwError } from 'rxjs';
import { tap } from 'rxjs/operators';

const REPORT_FILE_PDF = 'ReportDataDigital';
const REPORT_FILE_SCAN = 'ReportDataText';

@Component({
  selector: 'app-extended-form',
  templateUrl: './extended-form.component.html',
  styleUrls: ['./extended-form.component.scss'],
})
export class ExtendedFormComponent implements OnInit, AfterViewChecked {
  @ViewChild(FormReportDynamicComponent)
  formReportDynamicComponent: FormReportDynamicComponent;
  @ViewChild('fileInfoScanChild') _uploadFileScan: FileUploadModalComponent;
  @ViewChild('fileInfoPdfChild') _uploadFilePdf: FileUploadModalComponent;
  @ViewChild('formInput') _formInput: ElementRef<HTMLElement>;
  _returnData: object = {};
  currentObjFields: ReportFormFieldsModel[] = [];
  dataId: string = '';
  reportFormTemplateCode: string = '';
  businessCode: string = '';
  isDisabledForm: boolean = true;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  baseEntData: BaseEntModel = new BaseEntModel();
  reportFileType: string = 'ESRReportAttachFile';
  fileScanUpload: File[] = [];
  fileScanUploaded: FilesUploadModelV2[] = [];
  filePDFUpload: File[] = [];
  filePDFUploaded: FilesUploadModelV2[] = [];
  isNewFileScan: boolean = false;
  isNewFilePDF: boolean = false;

  dataSourceStore = [];
  reportAssignment;

  isEditorStatus: boolean = false;
  isViewerStatus: boolean = false;
  isEnterprise: boolean = true;

  reportForm;
  reportTemplate;

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private fieldsService: FieldsService,
    public translate: TranslateService,
    public toast: ToastrService,
    public basicService: BasicService,
    public reportFormService: ReportFormService,
    public reportManagementService: ReportManagementService,
    private _layerListService: LayerListService,
    private routerService: Router
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });

    this.activatedRoute.queryParams.subscribe((params) => {
      this.reportFormTemplateCode = params.reportFormTemplateCode;
      this.businessCode = params.businessCode;
    });
  }

  ngOnInit(): void {
    this.loadReportForm();
    this.loadAttachFile();
    this.getReportAssignmentData();
    this.getAccountRole();
  }

  getAccountRole() {
    let role = this.authService.getCurrentRole();
    if (role != 'ENTERPRISE') {
      this.isEnterprise = false;
    } else {
      this.isEnterprise = true;
    }
  }

  getCurrentUser() {
    const userDetailCookie = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (!userDetailCookie) return;
    return JSON.parse(Base64.decode(userDetailCookie));
  }

  hasPermission(emails: string): boolean {
    const listEmail = emails?.split(';')?.filter(Boolean) || [];
    const baseEntEmail = this.baseEntData?.['email'];
    const userDetail = this.getCurrentUser();
    const email = userDetail.email;
    return email && [...listEmail, baseEntEmail].includes(email);
  }

  getReportAssignmentData() {
    this.reportFormService.getReportAssignmentById(this.dataId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.reportForm = result.data;
          if (!this.hasPermission(this.reportForm?.emails)) {
            this.toast.error('Không có quyền truy cập biểu mẫu này');
            this.routerService.navigate(['error/401'], { queryParams: {} });
            return;
          }
          if (this.isEnterprise) {
            // account Enterprise
            if (this.reportForm?.status?.code === '0') {
              // edit
              this.isViewerStatus = false;
              this.isEditorStatus = true;
            } else {
              // view
              this.isViewerStatus = true;
              this.isEditorStatus = false;
            }
          } else {
            // view
            this.isViewerStatus = true;
            this.isEditorStatus = false;
          }
          const reportTemplateId = this.reportForm?.reportTemplate?.id;
          if (reportTemplateId) this._loadReportDetailData(reportTemplateId);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  loadAttachFile() {
    this.reportFormService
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
              if (item.type.code === REPORT_FILE_SCAN) {
                this.fileScanUploaded.push(fileInfo);
              }
              if (item.type.code === REPORT_FILE_PDF) {
                this.filePDFUploaded.push(fileInfo);
              }
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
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

  private _loadReportDetailData(reportTemplateId) {
    this.reportManagementService
      .getReportTemplateById(reportTemplateId)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.reportTemplate = result.data;
            if (this.reportForm)
              this.reportForm.reportTemplate = this.reportTemplate;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  handleFormChange($event) {}

  openUploadFileScan() {
    let modalTitle = 'Tập tin scan';
    let title = '';
    let subTitle = '';
    this._uploadFileScan.open(modalTitle, title, subTitle);
  }

  openUploadFilePdf() {
    let modalTitle = 'Tập tin pdf';
    let title = '';
    let subTitle = '';
    this._uploadFilePdf.open(modalTitle, title, subTitle);
  }

  loadReportForm() {
    this.reportFormService.getReportForm(this.reportFormTemplateCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentObjFields = this.reportFormService.customFieldReportForm(
            result.data
          );

          this.filterNotInputFields();
          result.data.forEach((element) => {
            this.reportFormService.customDataReportForm(
              this._returnData,
              element
            );
            const extra = JSON.parse(element.extra);
            this.getDataSource(
              extra.dataSourceApi,
              this._returnData[element.code].idFieldParent
            );
            this.getDataSource(extra.dataSourceApiL1);
          });

          this.loadReportFormData();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  loadReportFormData() {
    this.reportFormService
      .getReportFormData(this.reportFormTemplateCode, this.businessCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            result.data.forEach((element) => {
              try {
                const json = JSON.parse(element.value);
                if (
                  this._returnData[element.reportDesignCode].componentUI ===
                  'Combobox(SingleChoice)'
                ) {
                  this._returnData[element.reportDesignCode].value = json;
                  // thay đổi cho danh sách chọn nhiều
                  // } else if (this._returnData[element.reportDesignCode].componentUI === 'Combobox(MultiChoice)') {
                  //   this._returnData[element.reportDesignCode].value = json.map(ele => ele.code);
                } else {
                  this._returnData[element.reportDesignCode].value = json;
                }
              } catch (error) {
                this._returnData[element.reportDesignCode].value =
                  element.value;
              }
            });
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  submitUpdateScanURL($event) {
    if ($event.fileUploaded.length === 0) {
      this.isNewFileScan = false;
      this.deleteReportAttachFile(this.fileScanUploaded, (result) => {});
    } else {
      this.isNewFileScan = true;
    }
    this.fileScanUpload = [...$event.fileUpload];
    this.fileScanUploaded = [...$event.fileUploaded];
  }

  submitUpdatePdfURL($event) {
    if ($event.fileUploaded.length === 0) {
      this.isNewFilePDF = false;
      this.deleteReportAttachFile(this.filePDFUploaded, (result) => {});
    } else {
      this.isNewFilePDF = true;
    }
    this.filePDFUpload = [...$event.fileUpload];
    this.filePDFUploaded = [...$event.fileUploaded];
  }

  deleteReportAttachFile(fileList, callbackSuccess) {
    for (let item of fileList) {
      // fileList has only lenght = 1
      if (item.id) {
        this.reportFormService.deleteReportAttachFile(item.id).subscribe(
          (rs) => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              callbackSuccess(result);
              // this.toast.success(result.message);
              // this.back();
            } else {
              if (!this.authService.checkInvalidResponse(result))
                this.toast.error(result.message);
            }
          },
          (error) => {
            this.toast.error(error.message);
          }
        );
      }
    }
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      {},
      true,
      this.currentObjFields,
      [],
      true
    );
  }

  onCancel() {
    this.updateReportAssignment('2').then(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  onSubmit() {
    const createDynamicDataApis = this.formReportDynamicComponent?.createData();
    if (this.isDynamicForm() && !createDynamicDataApis?.length) return;
    const apis = [
      ...(createDynamicDataApis?.length > 0 ? createDynamicDataApis : []),
      this.create(),
      this.uploadFile(
        this.fileScanUpload,
        this.fileScanUploaded,
        REPORT_FILE_SCAN
      ),
      this.uploadFile(
        this.filePDFUpload,
        this.filePDFUploaded,
        REPORT_FILE_PDF
      ),
      this.updateReportAssignment('1'),
    ];
    Promise.all(apis).then(
      (response) => {
        let successAll = true;
        for (let rs of response) {
          if (!rs) continue;
          let result = rs as ApiReturnModel;
          if (result?.code == 0) {
            // this.toast.success(result.message);
          } else {
            successAll = false;
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        }
        if (successAll) {
          this.toast.success(
            this.translate.instant('business-report-successful_submission')
          );
          this.back();
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  onUpdate() {
    const createDynamicDataApis = this.formReportDynamicComponent?.createData();
    if (this.isDynamicForm() && !createDynamicDataApis?.length) return;
    const apis = [
      ...(createDynamicDataApis?.length > 0 ? createDynamicDataApis : []),
      this.create(),
      this.uploadFile(
        this.fileScanUpload,
        this.fileScanUploaded,
        REPORT_FILE_SCAN
      ),
      this.uploadFile(
        this.filePDFUpload,
        this.filePDFUploaded,
        REPORT_FILE_PDF
      ),
    ];

    Promise.all(apis).then(
      (response) => {
        let successAll = true;
        for (let rs of response) {
          if (!rs) continue;
          let result = rs as ApiReturnModel;
          if (result?.code == 0) {
            // this.toast.success(result.message);
          } else {
            successAll = false;
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        }
        if (successAll) {
          this.toast.success(this.translate.instant('global_edit_success'));
          this.back();
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  uploadFile(fileUpload, fileUploaded, fileTypeCode) {
    if (fileUpload.length > 0) {
      const resultScan = this.reportManagementService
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
            this.uploadAttachFile(fileTypeCode);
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

  create() {
    if (this.formReportDynamicComponent)
      return new Error('Dữ liệu không hợp lệ');

    if (this.isDisabledForm) {
      return new Error('Vui lòng chuyển trạng thái chỉnh sửa');
    }

    for (const key in this._returnData) {
      if (Object.prototype.hasOwnProperty.call(this._returnData, key)) {
        const element = this._returnData[key];
        if (element.errorMessage) return new Error(element.errorMessage);
      }
    }

    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObjectReportForm(
        this._returnData
      );
      const postData = {
        objClassITDCode: this.baseEntData.objClass.code,
        businessCode: this.baseEntData.businessCode,
        reportTemplateCode: this.reportFormTemplateCode,
        ESRReportDatas: [],
      };

      for (const [key, value] of Object.entries(data)) {
        postData.ESRReportDatas.push({
          objClassITDCode: this.baseEntData.objClass.code,
          businessCode: this.baseEntData.businessCode,
          reportTemplateCode: this.reportFormTemplateCode,
          reportDesignCode: key,
          value:
            typeof value === 'string'
              ? value
              : value !== null
                ? JSON.stringify(value)
                : undefined,
        });
      }

      return this.reportFormService.createReportFormData(postData).toPromise();
    } else {
      const requiredFieldNames =
        requirementData?.['requiredFields']?.join(', ');
      if (requiredFieldNames)
        return new Error(
          this.translate
            .instant('popup-editor-error_required')
            .replace('{fields}', requiredFieldNames)
        );

      const invalidFieldNames = requirementData?.['invalidFields']?.join(', ');
      if (invalidFieldNames)
        return new Error(
          this.translate
            .instant('popup-editor-error_invalid')
            .replace('{fields}', invalidFieldNames)
        );
    }
  }

  uploadAttachFile(fileTypeCode) {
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
    let getFileInfo = (fileInfo: FilesUploadModelV2) => {
      return {
        name: fileInfo.name,
        fileName: fileInfo.fileName,
        fileType: this.reportFileType,
        fileSize: fileInfo.fileSize.toString(),
        fileURL: fileInfo.fileURL,
      };
    };
    let responseUploadList = [];
    let updateAttachFile = (isNewFile, fileInfoList, typeCode) => {
      if (isNewFile && fileInfoList.length > 0) {
        bodyData['type'].code = typeCode;
        bodyData = Object.assign(bodyData, getFileInfo(fileInfoList[0]));
        let promsieScran = this.reportFormService
          .reportAttachFile(bodyData)
          .toPromise();
        responseUploadList.push(promsieScran);
      }
    };
    if (fileTypeCode === REPORT_FILE_SCAN)
      updateAttachFile(
        this.isNewFileScan,
        this.fileScanUploaded,
        REPORT_FILE_SCAN
      );
    if (fileTypeCode === REPORT_FILE_PDF)
      updateAttachFile(
        this.isNewFilePDF,
        this.filePDFUploaded,
        REPORT_FILE_PDF
      );

    if (this.filePDFUploaded.length === 0 && this.fileScanUploaded.length === 0)
      return [];
    return responseUploadList;
  }

  updateReportAssignment(code: string) {
    // code: 1. xác nhận.  code: 2. từ chối.
    let bodyData = {
      status: {
        code: code,
      },
    };
    return this.reportFormService
      .updateReportAssignment(this.dataId, bodyData)
      .toPromise();
  }

  async getDataSource(url: string, idFieldParent: string = '') {
    let apiUrl = url;
    if (!apiUrl) return;

    if (idFieldParent) {
      const valueFieldParent =
        this._returnData[idFieldParent]?.value?.code ||
        this._returnData[idFieldParent]?.value;

      if (!valueFieldParent) return;

      apiUrl = apiUrl
        .replace('District', 'District/of/' + valueFieldParent)
        .replace('Ward', 'Ward/of/' + valueFieldParent);
    } else {
      const dataSource = this.dataSourceStore.find(
        (element) => element.url === apiUrl
      );
      if (dataSource?.data) return dataSource;
    }

    const result = await this.fieldsService
      .getSelectboxForPopupEditor(apiUrl)
      .toPromise();
    if (result['code'] !== 0) return;
  }

  disableForm(disabled: boolean) {
    const elements = (this._formInput.nativeElement as any).elements;
    for (var i = 0, len = elements.length; i < len; ++i) {
      if (elements[i].id === 'dropdownMultiSelectbox') continue;
      elements[i].disabled = disabled;
    }
  }

  isDynamicForm() {
    return Object.keys(this._returnData).length === 0;
  }
}
