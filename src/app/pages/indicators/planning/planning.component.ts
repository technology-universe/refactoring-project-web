import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

import { PlanningForecastModalComponent } from './planning-forecast-modal/planning-forecast-modal.component';

import { PlanModel } from '../shared/models/plan.model';
import { PlanService } from '../shared/services/plan.service';
import { YearService } from '../shared/services/year.service';
import { YearModel } from '../shared/models/year.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ReportService } from '../shared/services/report.service';
import { ReportModel } from '../shared/models/report.model';

@Component({
  selector: 'app-planning',
  templateUrl: './planning.component.html',
  styleUrls: ['./planning.component.scss'],
})
export class PlanningComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  plans: PlanModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = '';
  sortBy: string = '';
  sortOrder: string = '';

  year: string;
  years: YearModel[] = [];

  reportId: string;
  reports: ReportModel[] = [];

  @ViewChild('PlanningForecastModal')
  private planningForecastModal: PlanningForecastModalComponent;

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  module: string;

  constructor(
    private service: PlanService,
    private yearService: YearService,
    private reportService: ReportService,

    private router: Router,
    public toast: ToastrService,
    public translate: TranslateService
  ) {
    if (this.router.url.includes('/indicators/planning')) {
      this.module = 'planning';
    } else if (this.router.url.includes('/indicators/value-target')) {
      this.module = 'value-target';
    } else {
      this.module = 'report';
    }
  }

  ngOnInit() {
    this.year = new Date().getFullYear().toString();
    this.sortBy = 'name';
    this.sortOrder = 'asc';

    this.loadYear();
    this.loadReports();
  }

  async loadYear() {
    try {
      const result = <ApiReturnModel>(
        await this.yearService.search('', 'desc', '').toPromise()
      );
      if (result.code == 0) {
        this.years = result.data.filter((x) => x.show == '1');

        const currentYearString = new Date().getFullYear().toString();
        const currentYearModel: YearModel = this.years.find(
          (x) => x.year === currentYearString
        );
        this.year = currentYearModel?.year ?? this.years[0]?.year;

        this.loadData();
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  async loadReports() {
    try {
      const result = <ApiReturnModel>(
        await this.reportService.getList().toPromise()
      );
      if (result.code == 0) {
        this.reports = result.data as ReportModel[];
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>(
        await this.service
          .search(
            this.sortBy,
            this.sortOrder,
            this.searchKey,
            '',
            this.reportId ?? '',
            !this.year || this.year == '0' ? '' : this.year
          )
          .toPromise()
      );
      if (result.code == 0) {
        this.plans = result.data;
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this.loadData();
  }

  create() {
    this.router.navigate(['indicators/planning/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.router.navigate(['indicators/planning/update', id], {
      queryParams: {},
    });
  }

  addTime(id: string) {
    this.router.navigate(['indicators/' + this.module + '/time', id], {
      queryParams: { year: this.year },
    });
  }

  delete(id: string) {
    this.title = 'indicator-plan-confirmdelete_title';
    this.subTitle = 'indicator-plan-confirmdelete_subtitle';
    this.modalType = 'delete';
    this.deleteModal.open(id);
  }

  submit($event) {
    this.service.delete($event).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('delete-success'));

          this.loadData();
        } else {
          this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );

    this.deleteModal.close();
  }

  openForecastModal(planId: string) {
    if (this.plans.find((x) => x.id == planId).forecast) {
      this.planningForecastModal.planId = planId;
      this.planningForecastModal.loadData();
      this.planningForecastModal.open();
    }
  }
}
