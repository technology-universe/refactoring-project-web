import { Component, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { Router } from '@angular/router';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { DatePipe } from '@angular/common';
import { YearModel } from '../indicators/shared/models/year.model';
import { YearService } from '../indicators/shared/services/year.service';
import { PlanModel } from '../indicators/shared/models/plan.model';
import { PlanService } from '../indicators/shared/services/plan.service';

@Component({
  selector: 'app-trending',
  templateUrl: './trending.component.html',
  styleUrls: ['./trending.component.scss'],
})
export class TrendingComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  years: YearModel[] = [];
  year: string;

  planReportId1: PlanModel;
  planReportId2: PlanModel;
  planReportId4: PlanModel;
  planReportId7: PlanModel;
  planReportId8: PlanModel;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _pubSubService: PubSubService,
    private _routerService: Router,
    private _dashboardService: DashboardService,
    private _datePipe: DatePipe,
    private _yearService: YearService,
    private _planService: PlanService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadYear();
  }

  //#endregion

  //#region Event

  handleYearChange($event) {
    this._loadPlan();
  }

  //#endregion

  //#region Data

  private _loadYear() {
    this._yearService
      .search('', 'desc', '')
      .subscribe((res: ApiReturnModel) => {
        if (res.code == 0) {
          this.years = res.data.filter((x) => x.show == '1');

          let currentYearString = new Date().getFullYear().toString();
          let currentYearModel: YearModel =
            this.years.find((x) => x.year == currentYearString) ??
            this.years?.[0];
          this.year = currentYearModel ? currentYearModel.year : '0';
          this._loadPlan();
        } else {
          this._toastrService.error(res.message);
        }
      });
  }

  private _loadPlan() {
    if (!this.year) return;

    this.planReportId1 = undefined;
    this.planReportId2 = undefined;
    this.planReportId4 = undefined;
    this.planReportId7 = undefined;
    this.planReportId8 = undefined;

    this._planService
      .search('name', 'asc', '', '', '', this.year)
      .subscribe((res: ApiReturnModel) => {
        if (res.code == 0) {
          const plans = res.data as PlanModel[];
          this.planReportId1 = plans.find((item) => item.reportId === '1');
          this.planReportId2 = plans.find((item) => item.reportId === '2');
          this.planReportId4 = plans.find((item) => item.reportId === '4');
          this.planReportId7 = plans.find((item) => item.reportId === '7');
          this.planReportId8 = plans.find((item) => item.reportId === '8');
        } else {
          this._toastrService.error(res.message);
        }
      });
  }

  //#endregion

  //#region Method

  //#endregion
}
