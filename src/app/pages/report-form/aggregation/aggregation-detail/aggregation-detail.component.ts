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

@Component({
  selector: 'app-aggregation-detail',
  templateUrl: './aggregation-detail.component.html',
  styleUrls: ['./aggregation-detail.component.scss']
})
export class AggregationDetailComponent implements OnInit {

  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  filterData = [];

  boolen = false;
  objectData = ["reportTemplateName", "description"];
  page: number = 1;
  pageSize: number = 7;
  collectionSize: number;
  size = 'lg';
  src: any;
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";

  disableAggregate: boolean = true;
  reportTemplateCode: string = '';

  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(SampleSaveModalComponent) saveModal;
  @ViewChild(ViewSampleComponent) ViewSampleModal;

  constructor(
    private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService,
    private authService: AuthService,
    public translate: TranslateService,
    public activatedRoute: ActivatedRoute) {
    this.activatedRoute.queryParams.subscribe(params => {
      this.reportTemplateCode = params.reportTemplateCode;
    });
  }

  public ngOnInit() {
    this.getBusinessList();
    this.getAggregationDetail();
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

  getAggregationDetail() {
    this.disableAggregate = false;
    this.reported.getAggregationDetail('code', 'asc', '', this.reportTemplateCode, '').subscribe(res => {
      if (res.code == 0) {
        console.log(res.data);
        // this.allDataTable = res.data;
        // this.dataTableFilter = this.allDataTable;
        // this.changePage();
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
    // console.log('getBusinessSubmittedList', row);
  }

  choseReportAggregation(row) {
    // console.log('choseReportAggregation', row);
  }

  onCheckValue(row, checkValue) {
    console.log("row", row);
    // console.log("checkValue", checkValue);
  }

  isCheckValue(val) {
    // console.log("isCheckValue", val);
  }

  aggregateData() {
    this.getBusinessList();
  }

  back() {
    this.basicService.backToPreviousPage('');
  }

}

