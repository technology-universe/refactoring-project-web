import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from "@angular/router";

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { SampleSaveModalComponent } from '../sample-save-modal/sample-save-modal.component';
import { ViewSampleComponent } from '../view-sample/view-sample.component';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'business-list',
  templateUrl: './business-list.component.html',
  styleUrls: ['./business-list.component.scss']
})
export class BusinessListComponent implements OnInit {
  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  filterData = [];

  boolen = false;
  objectData = ["name", "businessCode", "businessName", "businessAddress", "legalRep", "address", "email"];
  page: number = 1;
  pageSize: number = 10;
  collectionSize: number = 0;
  size = 'lg';
  src: any;
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";

  disableAggregate: boolean = true;
  reportFormId: string = '';
  reportTemplateCode: string = '';
  reportFormTypeCode: string = '';
  businessCodeArr: string[] = [];
  businessCode: string = "";
  fileInfoScan: FilesUploadModel[] = [];
  fileInfoPDF: FilesUploadModel[] = [];

  objFields: ObjectFieldModel[] = [];
  _notShowingEditorFields: string[] = [
    'code',
    'businesscode',
    'reporttype',
    'periodcode',
    'reporttemplatecode',
    'objclassitdcode',
    'reportformtypecode',
  ];

  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(SampleSaveModalComponent) saveModal;
  @ViewChild(ViewSampleComponent) ViewSampleModal;
  @ViewChild("fileInfoScanChild") _uploadFileScan: FileUploadModalComponent;
  @ViewChild("fileInfoPdfChild") _uploadFilePdf: FileUploadModalComponent;

  constructor(
    private reported: ReportService,
    public basicService: BasicService,
    private authService: AuthService,
    private routerService: Router,
    public toast: ToastrService,
    public translate: TranslateService,
    public activatedRoute: ActivatedRoute,
    public reportFormService: ReportFormService,
    private _dynamicService: DynamicService,
    private _layerListService: LayerListService) {
    this.activatedRoute.queryParams.subscribe(params => {
      this.reportTemplateCode = params.reportTemplateCode;
      this.reportFormTypeCode = params.reportFormTypeCode;
    });
  }

  public ngOnInit() {
    if (!this.reportFormTypeCode) this.getBusinessList();
    else this._loadObjFields();
  }

  openModal(code, name) {
    this.saveModal.open(code, name);
  }

  getDynamicBusinessList() {
    this.disableAggregate = false;
    this._dynamicService.getListPagingObject(this.page, this.pageSize, 'code', 'asc', 'InformationReport', '', '', this.searchKey, { reportTemplateCode: this.reportTemplateCode }).subscribe(res => {
      const rs = res as ApiReturnModel;
      if (rs.code == 0) {
        const data = rs.data as ListPagingModel;
        this.allDataTable = data.content ?? [];
        this.dataTableFilter = this.allDataTable;
        this.dataTable = this.dataTableFilter;
        this.collectionSize = data.totalElements;
      }
      else {
        if (!this.authService.checkInvalidResponse(rs)) this.toast.error(rs.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  private _loadObjFields() {
    this._layerListService.getLayerFields('InformationReport', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data as ObjectFieldModel[];
          this.objFields = this.objFields.filter(objField => objField?.[ObjectFieldShowType.List]);
          this.getDynamicBusinessList();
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

  getShowColumns() {
    return this.objFields?.filter(
      (objField) =>
        !this._notShowingEditorFields.includes(objField.code?.toLowerCase())
    );
  }

  getBusinessList() {
    this.disableAggregate = false;
    this.reported.getBusinessList('code', 'asc', '', this.reportTemplateCode).subscribe(res => {
      if (res.code == 0) {
        this.allDataTable = res.data;
        this.dataTableFilter = this.allDataTable;
        this.changePage();
      }
      else {
        if (!this.authService.checkInvalidResponse(res)) this.toast.error(res.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  detailSample(data) {
    this.ViewSampleModal.open(data);
  }

  changePage() {
    if (!this.reportFormTypeCode) {
      this.collectionSize = this.dataTableFilter.length;
      this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
    } else {
      this.getDynamicBusinessList();
    }
  }

  search(event) {
    let a = decodeURI(event.search_string);

    if (this.reportFormTypeCode) {
      this.page = 1
      this.searchKey = a;
      this.getDynamicBusinessList();
      return;
    }

    let sear = a.trim().toLowerCase();
    if (a == '') {
      this.dataTableFilter = this.allDataTable;
    }
    else {
      this.filterData = this.allDataTable.filter(x => {
        let row = x;
        for (let key of this.objectData) {
          let cell = row[key];
          if (cell != null) {
            let cell = row[key].toString().toLowerCase()
            if (cell.includes(sear)) {
              return row
            }
          }
        }
      });
      this.dataTableFilter = this.filterData;
    }
    this.changePage();
  }

  getBusinessSubmittedList(row) {
    const id = row.id ?? row.Id;
    const businessCode = row.businessCode ?? row.BusinessCode;
    if (!id || !businessCode) return;

    if (!row.businessCode && row.BusinessCode) {
      this.loadReportForm(id, businessCode);
    } else {
      this.routerService.navigate(["report-form/aggregation/business-list", id], {
        queryParams: {
          reportFormTemplateCode: this.reportTemplateCode,
          businessCode: businessCode
        },
      });
    }
  }

  onCheckValue(row, checkValue) {
    const businessCode = row.businessCode ?? row.BusinessCode;
    if (!businessCode) return;

    if (!checkValue) {
      this.businessCodeArr = this.businessCodeArr.filter(businessCodeItem => businessCodeItem !== businessCode);
      return;
    }
    
    this.businessCodeArr.push(businessCode);
  }

  isCheckValue(val) {
  }

  aggregateData() {
    this.routerService.navigate(["report-form/aggregation/aggregation-detail"], {
      queryParams: {
        businessCodeArr: this.businessCodeArr?.join(','),
        reportTemplateCode: this.reportTemplateCode,
        reportFormTypeCode: this.reportFormTypeCode
      },
    });
  }

  back() {
    this.basicService.backToPreviousPage('');
  }

  //#region open a attachment file 
  openUploadFileScan(row,checkShow) {
    this.businessCode = row.code ?? row.BusinessCode;
    this.loadAttachFile(checkShow);
  }

  openUploadFilePdf(row,checkShow) {
    this.businessCode = row.code ?? row.BusinessCode;
    this.loadAttachFile(checkShow);
  }

  loadReportForm(id, businessCode) {
    this.reportFormService.getReportAssignment(this.reportTemplateCode, businessCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data;
        this.reportFormId = data?.[0]?.id;

        this.routerService.navigate(["report-form/aggregation/business-list", id], {
          queryParams: {
            reportFormTemplateCode: this.reportTemplateCode,
            businessCode: businessCode,
            reportFormId: this.reportFormId ?? ''
          },
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadAttachFile(checkShow) {
    this.fileInfoScan = [];
    this.fileInfoPDF = [];
    this.reportFormService.getReportAttachFile(this.reportTemplateCode, this.businessCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data;
        // this.reportFormId = data?.[0]?.id;

        let getFileValue = (item) => {
          return {
            id: item.id,
            downloadFileURI: item.fileURL,
            fileURL: item.fileURL,
            fileName: item.fileName,
            type: item.fileType,
            fileSize: item.fileSize,
            name: item.name
          }
        };
        for (let item of data) {
          let fileInfo = getFileValue(item);
          if (item.type.code === 'ReportDataText') {
            this.fileInfoScan.push(fileInfo);
          }
          if (item.type.code === 'ReportDataDigital') {
            this.fileInfoPDF.push(fileInfo);
          }
        }
        let modalTitle = "Tập tin scan";
        let title = "";
        let subTitle = "";
        if (checkShow === 1) {
          this._uploadFileScan.open(modalTitle, title, subTitle);
        } else {
          this._uploadFilePdf.open(modalTitle, title, subTitle);
        }
        
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }


  //#endregion open a attachment file

}
