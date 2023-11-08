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
import { ApiReturnModel } from '@app/shared/models/global.model';
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';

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
  collectionSize: number;
  size = 'lg';
  src: any;
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";

  disableAggregate: boolean = true;
  reportTemplateCode: string = '';
  businessCodeArr = '';
  businessCode: string = "";
  fileInfoScan: FilesUploadModel[] = [];
  fileInfoPDF: FilesUploadModel[] = [];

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
    public reportFormService: ReportFormService) {
    this.activatedRoute.queryParams.subscribe(params => {
      this.reportTemplateCode = params.reportTemplateCode;
    });
  }

  public ngOnInit() {
    this.getBusinessList();
  }

  openModal(code, name) {
    this.saveModal.open(code, name);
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
    this.collectionSize = this.dataTableFilter.length;
    this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  }

  search(event) {
    let a = decodeURI(event.search_string);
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
    this.routerService.navigate(["report-form/aggregation/business-list", row.id], {
      queryParams: { reportFormTemplateCode: this.reportTemplateCode, businessCode: row.businessCode },
    });
  }

  onCheckValue(row, checkValue) {
    this.businessCodeArr = this.businessCodeArr + ',' + row.businessCode;
  }

  isCheckValue(val) {
  }

  aggregateData() {
    this.routerService.navigate(["report-form/aggregation/aggregation-detail"], {
      queryParams: { businessCodeArr: this.businessCodeArr, reportTemplateCode: this.reportTemplateCode },
    });
  }

  back() {
    this.basicService.backToPreviousPage('');
  }

  //#region open a attachment file 
  openUploadFileScan(row,checkShow) {
    this.businessCode = row.code;
    this.loadAttachFile(checkShow);
  }

  openUploadFilePdf(row,checkShow) {
    this.businessCode = row.code;
    this.loadAttachFile(checkShow);
  }

  loadAttachFile(checkShow) {
    this.fileInfoScan = [];
    this.fileInfoPDF = [];
    this.reportFormService.getReportAttachFile(this.reportTemplateCode, this.businessCode).subscribe(rs => {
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
            name: item.name
          }
        };
        for (let item of result.data) {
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
