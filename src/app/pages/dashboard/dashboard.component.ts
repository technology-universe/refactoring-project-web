import { Component, OnInit, ViewChild } from '@angular/core';
import { ComponentModelType } from '@app/shared/enums/component-type.enum';
import {
  DashboardModel,
  UserDashboardModel,
} from '@app/shared/models/component.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { FilterModalComponent } from './filter-modal/filter-modal.component';
import { Router } from '@angular/router';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { DatePipe } from '@angular/common';
import { HeaderBannerComponent } from './header-banner/header-banner.component';
import { isBNH } from '@app/core/lib/check-province-code';
import { YearModel } from '../indicators/shared/models/year.model';
import { ValueTargetService } from '../indicators/shared/services/value-target.service';
import { YearService } from '../indicators/shared/services/year.service';
import { PlanModel } from '../indicators/shared/models/plan.model';
import { PlanService } from '../indicators/shared/services/plan.service';
import { ParamService } from '@app/core/services/system/param.service';
import { ParamModel } from '@app/shared/models/param.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  //#region Input, Output

  @ViewChild(HeaderBannerComponent)
  _headerBannerModal: HeaderBannerComponent;
  @ViewChild(FilterModalComponent)
  _filterModal: FilterModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  tabIndex = 0;
  isChanged = false;
  useChartDashboard = false;
  useDynamicDashboard = false;
  useConfigDynamicDashboardButton = false;
  componentModelTypes;
  userId: string = '';
  isAdmin: boolean = false;
  searchKey: string = '';
  listDashboard: DashboardModel[];
  selectedDashboard: DashboardModel;
  filterCondition: any;
  isBNH = isBNH;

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
    private _planService: PlanService,
    private _paramService: ParamService
  ) {
    this._getParamByCondition();
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadYear();
    this.componentModelTypes = Object.keys(ComponentModelType).filter((v) =>
      isNaN(Number(v))
    );

    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    this.isAdmin = this._authService.isAdmin();
    if (this.isAdmin) {
      // this._loadPermissionGroupByAdmin(this.searchKey);
      this._loadListDashboardByAdmin();
    } else {
      // this._loadPermissionGroupByUserId(this.userId, this.searchKey);
      this._getListDashboardByUserId(this.userId);
    }
  }

  //#endregion

  //#region Event

  handleOpenFilterModal($event) {
    const modalTitle = 'Cấu hình hiển thị Dashboard';
    const title = '';
    const subTitle = '';
    this._filterModal.open(modalTitle, title, subTitle);
  }

  handleLoadFilter($event) {
    this.filterCondition = $event;
  }

  handleSubmitFilter($event) {
    const data = $event;
    if (!data) return;

    const refresh = true;
    this.filterCondition = data.timeRange;
    this.selectedDashboard = data.selectedDashboard;

    const userDashboard = {
      user: {
        id: this.userId,
      },
      dashboard: {
        id: this.selectedDashboard?.id,
      },
      filterCondition: JSON.stringify(this.filterCondition),
    } as UserDashboardModel;

    this._pubSubService.onReloadRemoteListComponent(this.selectedDashboard);
    this._pubSubService.onReloadDataComponent(
      userDashboard.filterCondition,
      refresh
    );
    this._upsert(userDashboard);
  }

  handleGoToListPage($event) {
    this._routerService.navigate(['dashboard/list']);
  }

  handleYearChange($event) {
    this._loadPlan();
  }

  handleTabChange($event) {
    setTimeout(() => {
      this.tabIndex = $event.index;
      this.isChanged = true;
    }, 0);
  }

  //#endregion

  //#region Data

  private _getListDashboardByUserId(userId: string) {
    this._dashboardService.getListDashboardByUserId(userId).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDashboard = result.data as DashboardModel[];
          this._getUserDashboardByUserId(userId);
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

  private _loadListDashboardByAdmin() {
    this._dashboardService.getListDashboard('', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDashboard = result.data as DashboardModel[];
          this._getUserDashboardByUserId(this.userId);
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

  private _getUserDashboardByUserId(userId: string) {
    this._dashboardService.getUserDashboardByUserId(userId).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedDashboard = result?.data?.dashboard;
          const filterCondition = result?.data?.filterCondition;

          this._pubSubService.onReloadRemoteListComponent(
            this.selectedDashboard
          );
          this._pubSubService.onReloadDataComponent(filterCondition, false);
        } else {
          this.selectedDashboard = this.listDashboard?.[0];
          const datepickerType = this._headerBannerModal?.datepickerType;
          const datepickerValue = this._headerBannerModal?.getDatepickerValue();
          const filterCondition = {
            type: datepickerType,
            value: datepickerValue,
          };

          this._pubSubService.onReloadRemoteListComponent(
            this.selectedDashboard
          );
          this._pubSubService.onReloadDataComponent(
            JSON.stringify(filterCondition),
            false
          );
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _upsert(data: UserDashboardModel) {
    this._dashboardService.upsertUserDashboard(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code != 0) {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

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

  private _getParamByCondition() {
    const domainId = CacheAll.getCookie(CacheConst.DOMAIN_ID);
    this._paramService
      .getByCondition({
        code: 'THAMSO_DASHBOARD',
        catParameterCode: 'THAMSO_DASHBOARD',
        domainId: domainId,
      })
      .subscribe((rs) => {
        const res = rs as ApiReturnModel;
        if (res.code !== 0) return;
        const data = res.data as ParamModel;
        const value = JSON.parse(data.value);
        this.useChartDashboard = value.useChartDashboard;
        this.useDynamicDashboard = value.useDynamicDashboard;
        this.useConfigDynamicDashboardButton =
          value.useConfigDynamicDashboardButton;
      });
  }

  //#endregion

  //#region Method

  renderTitleHeaderBanner() {
    const fromDate = this.filterCondition?.value?.[0];
    const toDate = this.filterCondition?.value?.[1];

    const fromDateString = this._datePipe.transform(fromDate, 'dd/MM/yyyy');
    const toDateString = this._datePipe.transform(toDate, 'dd/MM/yyyy');

    const result = fromDateString + ' - ' + toDateString;
    return result;
  }

  //#endregion
}
