import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ReportPublicationService } from '../../../shared/services/report-publication.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute } from '@angular/router';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ExtendedManagementService } from '@app/pages/industrial-promotion/shared/services/extended-management.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { LayerListModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { SelectboxMultiChoiceV1Component } from '../../../reused/selectbox-multi-choice-v1/selectbox-multi-choice-v1.component';
import { ReportManagementService } from '../../../shared/services/report-management.service';
import * as XLSX from 'xlsx';
import { ExportResultModalComponent } from '../../../reused/export-result-modal/export-result-modal.component';
import { Table } from 'primeng/table';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { HttpResponse } from '@angular/common/http';
import { FileUpload } from 'primeng/fileupload';

interface UploadEvent {
  originalEvent: HttpResponse<any>;
  files: File[];
  currentFiles: File[];
}

@Component({
  selector: 'app-enterprise',
  templateUrl: './enterprise.component.html',
  styleUrls: ['./enterprise.component.scss'],
})
export class EnterpriseComponent implements OnInit {
  //#region Binding

  @ViewChild('fileUpload') fileUpload: FileUpload;
  @ViewChild('importExcelModal') _uploadFileModal: FileUploadModalComponent;

  @ViewChild('selectboxObjClassId')
  _selectboxField: SelectboxWSearchComponent;
  @ViewChild('selectboxEnterpriseId')
  _selectboxEnterprise: SelectboxMultiChoiceV1Component;
  @ViewChild(ExportResultModalComponent)
  _resultModal: ExportResultModalComponent;

  private _selectedDataLayer?: LayerListModel;
  @Input() set selectedDataLayer(value: LayerListModel) {
    this._selectedDataLayer = value;
    this.selectedDataLayerId = value?.id;
    // if (value) this._loadListEnterprises(value.code, value.subCode);
  }
  get selectedDataLayer() {
    return this._selectedDataLayer;
  }

  @Input() publicEnterpriseData: any[] = [];

  private _enterprises: any;
  listEnterprises: any;
  @Input() set enterprises(value: any[]) {
    this._enterprises = value;
    this.getEnterpriseEmails(value);
  }
  get enterprises() {
    return this._enterprises;
  }

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  loading: boolean = false;
  excelFileData: any;

  objClassList: any;

  selectedEnterprise: any[] = [];
  dataId: string = '';
  selectedDataLayerId;

  emailTagList: any = {};

  fileCode: string = 'ESRReportAssignment';
  code: string = 'ESRReportTemplate';
  subCode: string = '';
  isCreatePage: boolean;

  isDisabledPublic: boolean = true;
  displayModal: boolean = false;

  selectedTemplateId;
  selectedFile: File;

  //#endregion

  //#region Constructor

  constructor(
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _extendedManagementService: ExtendedManagementService,
    private _layerListService: LayerListService,
    private _reportPublicationService: ReportPublicationService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
      // if (this.dataId) this._loadData(this.dataId);
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this.isCreatePage = !this.dataId;
    this._loadObjClassData();
  }

  //#endregion

  //#region Events

  handleDownloadSampleFile() {
    const tmp = new Date().getTime();
    const fileName = this.fileCode + tmp;
    const url =
      'assets/file/ExcelImport_New/ExcelImport_' + this.fileCode + '.xlsx';
    const link = document.createElement('a');
    link.download = fileName;
    link.href = url;
    link.click();
  }

  handleSelectDataLayer($event, table: Table) {
    table.clear();
    this.selectedDataLayer = this.objClassList.find((el) => el.id === $event);
    this._loadListEnterprises(
      this.selectedDataLayer.code,
      this.selectedDataLayer.subCode
    );
  }

  handleTagsChanged($event) {
    const enterValue = $event.tag.displayValue;

    // validate email
    const msgError = AutoFormRegex.MailValidate(enterValue);
    if (msgError) {
      for (const item of this.selectedEnterprise) {
        const tagList = this.emailTagList[this.getBusinessCode(item)];
        this.emailTagList[this.getBusinessCode(item)] = tagList.filter(
          (item) => item.displayValue !== enterValue
        );
      }
      this._toastrService.error(enterValue + msgError);
    }
  }

  handleOpenUploadFileExcel() {
    this.displayModal = true;
  }

  handleUpload($event) {
    const data = new FormData();
    data.append('file', this.selectedFile);
    data.append('templateId', this.selectedTemplateId);
    this._submitImportExcel();
  }

  handleSelectFile($event: UploadEvent) {
    const file = $event.currentFiles?.[0];
    this.selectedFile = file;
    if (file) {
      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(this.selectedFile);
      reader.onload = (e: any) => {
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        this.excelFileData = data;
        this.excelFileData.shift();
      };
    }
  }

  handleRemove() {
    this.selectedFile = undefined;
    this.fileUpload?.clear();
    this.fileUpload?.clearIEInput();
    this.fileUpload?.clearInputElement();
  }

  handleSubmitImportExcel() {
    this._submitImportExcel();
  }

  //#endregion

  //#region Remote

  // private _loadData(id: string) {
  //   this._reportManagementService.getReportTemplateById(id).subscribe(
  //     (rs) => {
  //       const result = rs as ApiReturnModel;
  //       if (result.code === 0) {
  //         this.showingData = result.data;
  //         this._loadDataPublicEnterprise(this.showingData.code);
  //       } else {
  //         if (!this._authService.checkInvalidResponse(result))
  //           this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  // private _loadDataPublicEnterprise(reportTemplateCode: string) {
  //   this._reportPublicationService
  //     .getReportAssignment(reportTemplateCode)
  //     .subscribe(
  //       (rs) => {
  //         const result = rs as ApiReturnModel;
  //         if (result.code === 0) {
  //           this.publicEnterpriseData = result.data;
  //           this.selectedDataLayer =
  //             this.publicEnterpriseData?.[0]?.objClassITD;
  //           this.selectedDataLayerId = this.selectedDataLayer?.id;
  //           const layerCode = this.selectedDataLayer?.code;
  //           this._loadListEnterprises(layerCode, '');
  //         } else {
  //           if (!this._authService.checkInvalidResponse(result))
  //             this._toastrService.error(result.message);
  //         }
  //       },
  //       (error) => {
  //         this._toastrService.error(error.message);
  //       }
  //     );
  // }

  private _submitImportExcel() {
    this._reportPublicationService
      .importEnterpriseEmailExcel(this.selectedFile.name, this.selectedFile)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;

          if (result.code !== 0) {
            this._toastrService.error(result.message);
            return;
          }

          this._loadListEnterprises(
            this.selectedDataLayer.code,
            this.selectedDataLayer.subCode
          );
          this._resultModal.open(this.excelFileData, result.data);
          this.handleRemove();
          this.isDisabledPublic = false;
          this.displayModal = false;
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadObjClassData() {
    this._layerListService.getList('').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.objClassList = result.data;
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

  private _loadListEnterprises(layerCode: string, layerSubCode: string) {
    this.listEnterprises = [];
    if (!layerCode) return;

    this.loading = true;
    this._extendedManagementService
      .getListBaseEnt(layerCode, layerSubCode)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.getEnterpriseEmails(result.data);
            // this.enterprises = result.data.map((item) => ({
            //   ...item,
            //   objClass: { code: layerCode },
            // }));
            // // set value selectbox 02
            // const enterpriseList = [];
            // this.publicEnterpriseData.forEach((item) => {
            //   const enterpriseItem = this.enterprises.filter(
            //     (el) => el.businessCode === item.businessCode
            //   )[0];
            //   if (enterpriseItem) {
            //     enterpriseItem['emailTags'] = this.convertStrToArrEmails(
            //       item.emails
            //     );
            //     enterpriseList.push(enterpriseItem);
            //   }
            // });
            // this.emailTagList = {};
            // this.enterprises.forEach((enterprise) => {
            //   const emails = this.convertStrToArrEmails(enterprise.emails);
            //   this.emailTagList[this.getBusinessCode(enterprise)] =
            //     !emails?.length ? [] : [{ displayValue: emails }];
            // });

            // const listSelectedEnterprise = this.enterprises.filter(
            //   (enterprise) =>
            //     this.publicEnterpriseData.some(
            //       (item) => item.businessCode === enterprise.code
            //     )
            // );
            // if (listSelectedEnterprise?.length > 0)
            //   this.getEnterprise(listSelectedEnterprise);
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.loading = false;
        }
      );
  }

  //#endregion

  //#region Operators

  getReportAssignments() {
    const eSRReportAssignments = [];
    for (const item of this.selectedEnterprise) {
      const businessKey = this.getBusinessCode(item);
      const emailList = [];
      for (const itemTag of this.emailTagList[businessKey]) {
        const email = itemTag.displayValue;
        emailList.push(email);
      }
      const itemReportAssignment = {
        businessCode:
          item.businessCode && item.businessCode !== ''
            ? item.businessCode
            : item.code,
        emails: emailList.join(';'),
      };
      eSRReportAssignments.push(itemReportAssignment);
    }
    return eSRReportAssignments;
  }

  getPublicEnterprise(reportTemplateData?: any) {
    const data = {
      reportTemplate: {
        code: reportTemplateData?.code,
        name: reportTemplateData?.name,
        description: reportTemplateData?.description,
        wordTemplateURL: reportTemplateData?.wordTemplateURL,
        excelTemplateURL: reportTemplateData?.excelTemplateURL,
        dueDate: reportTemplateData?.dueDate,
        status: {
          code: '1',
          name: 'Công khai',
          objClass: 'ESRReportTemplateStatus',
        },
      },
      objClassITD: {
        code: this.selectedDataLayer.code,
        name: this.selectedDataLayer.name,
        nameEn: this.selectedDataLayer.nameEn,
      },
      eSRReportAssignments: this.getReportAssignments(),
    };

    return data;
  }

  getEnterprise($event) {
    this.selectedEnterprise = $event;

    // init Taglist container
    for (const item of this.selectedEnterprise) {
      const contactEmailList = !item.email
        ? [{ displayValue: item.email }]
        : [];
      this.emailTagList[this.getBusinessCode(item)] = contactEmailList;
    }

    // set value email when click edit
    if (this.publicEnterpriseData.length > 0) {
      for (const item of this.publicEnterpriseData) {
        const results = [];
        const emailArray = this.convertStrToArrEmails(item.emails);
        for (const email of emailArray) {
          results.push({ displayValue: email });
        }
        if (!item.objClassITD?.code) continue;
        this.emailTagList[item.businessCode + '_' + item.objClassITD?.code] =
          results;
      }
    }
  }

  getBusinessCode(item) {
    const businessCodeValue = item.businessCode ? item.businessCode : item.code;
    return businessCodeValue + '_' + item.objClass.code;
  }

  back() {
    this._basicService.backToPreviousPage(`report-form-v2/publication`);
  }

  convertStrToArrEmails(emails: string) {
    return emails?.split(';')?.filter((item) => item !== '') ?? [];
  }

  getEnterpriseEmails(enterprises) {
    this.listEnterprises = enterprises.map((item) => ({
      ...item,
      objClass: { code: this.selectedDataLayer?.code },
    }));
    // set value selectbox 02
    const enterpriseList = [];
    this.publicEnterpriseData.forEach((item) => {
      const enterpriseItem = this.listEnterprises.filter(
        (el) => el.businessCode === item.businessCode
      )[0];
      if (enterpriseItem) {
        enterpriseItem['emailTags'] = this.convertStrToArrEmails(item.emails);
        enterpriseList.push(enterpriseItem);
      }
    });
    this.emailTagList = {};
    this.listEnterprises.forEach((enterprise) => {
      const emails = this.convertStrToArrEmails(enterprise.emails);
      this.emailTagList[this.getBusinessCode(enterprise)] = !emails?.length
        ? []
        : [{ displayValue: emails }];
    });

    const listSelectedEnterprise = this.listEnterprises.filter((enterprise) =>
      this.publicEnterpriseData.some(
        (item) => item.businessCode === enterprise.code
      )
    );
    if (listSelectedEnterprise?.length > 0)
      this.getEnterprise(listSelectedEnterprise);
  }

  //#endregion
}
