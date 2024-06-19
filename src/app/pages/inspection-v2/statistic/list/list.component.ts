import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { StatisticService } from '../../shared/services/statistic.service';

@Component({
    selector: 'app-list',
    templateUrl: './list.component.html',
    styleUrls: ['./list.component.scss']
})
export class ListComponent implements OnInit {
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    showingData: any[] = [];
    allData: any[] = [];
    dataStatistic: any[] = [];
    dataStatisticIn: any;
    filterData: any[] = [];
    data: any;

    searchKey: string = "";
    selectedStatsId: string = "";

    page: number = 1;
    pageSize: number = 8;
    collectionSize = 0;
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    constructor(
        private routerService: Router,
        public activatedRoute: ActivatedRoute,
        public toast: ToastrService,
        public translate: TranslateService,
        public basicService: BasicService,
        private authService: AuthService,
        private statistictService: StatisticService) {

    }

    ngOnInit(): void {
        this.loadData();
    }

    loadData() {
        this.statistictService.getListStatistic().subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.allData = result.data;
                this.showingData = result.data;
                this.collectionSize = this.allData.length;
                this.changePage();
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }



    submit($event) {

        if ($event.type === "delete") {
            this.statistictService.deleteStatistic($event.id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("statistic_delete_report_success"));
                    this.loadData();
                    this.dataStatisticIn = null;
                    this.deleteModal.close();
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        }
    }
    deleteStatistic(stats: any) {
        let deleteStatisticId = stats.id;
        this.title = "statistic-confirmdelete_title";
        this.subTitle = "statistic-confirmdelete_subtitle";
        this.modalType = "delete";
        let data = {
            type: "delete",
            id: deleteStatisticId
        }
        this.deleteModal.open(data);

    }
    onSelect(stats: any) {
        this.selectedStatsId = stats.id;
        this.dataStatisticIn = null;
        this.statistictService.createReportCtrol(stats.data).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.dataStatisticIn = {
                    dataStatistic: result.data,
                    dataAPI: stats.data
                }
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }
    changePage() {
        this.dataStatistic = this.showingData.map((statistic, i) => ({ id: i + 1, ...statistic }))
            .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
    }

    onModelChangeForm(event) {
        let a = event;
        let sear = a.trim().toLowerCase();

        if (a == '') {
            this.showingData = this.allData;
        }
        else {
            this.filterData = this.allData.filter(x => {
                let row = x.name;
                let cell = row.toString().toLowerCase()
                if (cell.includes(sear)) {
                    return row
                }

            });
            this.showingData = this.filterData;
        }
        this.changePage();
    }
    back() {
        this.routerService.navigate(['statistic/data'], { queryParams: {} });
        this.dataStatisticIn = null;

    }
}
