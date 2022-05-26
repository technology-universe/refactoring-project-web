import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { SampleSaveModalComponent } from '../sample-save-modal/sample-save-modal.component';
import { ViewSampleComponent } from '../view-sample/view-sample.component';


@Component({
    selector: 'sample-detail',
    templateUrl: './sample-detail.component.html',
    styleUrls: ['./sample-detail.component.scss']
})
export class SampleDetailComponent implements OnInit {
    dataTable = [];
    allDataTable = [];
    dataTableFilter = [];
    filterData = [];

    boolen = false;
    objectData = ["name", "decription"];
    page: number = 1;
    pageSize: number = 7;
    collectionSize: number;
    size = 'lg';
    src: any;
    searchKey: string = "";
    sort: string = "desc";
    sortBy: string = "createdAt";

    scrollbarBody: PerfectScrollbarConfigInterface = {};
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    @ViewChild(SampleSaveModalComponent) saveModal;
    @ViewChild(ViewSampleComponent) ViewSampleModal;


    constructor(
        private reported: ReportService,
        public toast: ToastrService,
        public basicService: BasicService,
        private authService: AuthService,
        public translate: TranslateService) { }

    public ngOnInit() {
        // this.getListSample();
        this.getBusinessSubmitted();
        this.getReportList();
    }

    openModal(code, name) {
        this.saveModal.open(code, name);
    }

    getListSample() {
        this.reported.getListSample().subscribe((res: ApiReturnModel) => {
            if (res.code == 0) {
                this.allDataTable = res.data;
                this.dataTableFilter = res.data;
                this.getBusinessSubmitted();
            }
            else {
                if (!this.authService.checkInvalidResponse(res)) this.toast.error(res.message);
            }
        }, error => {
            this.toast.error(error.message);
        });
    }

    getReportList() {
        this.reported.getReportList().subscribe((res: ApiReturnModel) => {
            if (res.code == 0) {
                console.log('reportlist', res.data);
                this.allDataTable = res.data;
                this.dataTableFilter = res.data;
                this.getBusinessSubmitted();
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

    getBusinessSubmitted() {
        this.allDataTable.forEach(function (e) {
            if (typeof e === "object") {
                e["businessSubmitted"] = 0;
            }
        });
        this.changePage();
        console.log("allDataTable", this.allDataTable);
        // this.reported.getListSample().subscribe((res: ApiReturnModel) => {
        //   if (res.code == 0) {
        //     this.allDataTable = res.data;
        //     this.dataTableFilter = res.data;
        //     console.log("dataTableFilter", this.dataTableFilter);
        //     this.changePage();
        //   }
        //   else {
        //     if (!this.authService.checkInvalidResponse(res)) this.toast.error(res.message);
        //   }
        // }, error => {
        //   this.toast.error(error.message);
        // });
    }

    getBusinessSubmittedList(row) {
        console.log('getBusinessSubmittedList', row);
    }

    choseReportAggregation(row) {
        console.log('choseReportAggregation', row);
    }


}
