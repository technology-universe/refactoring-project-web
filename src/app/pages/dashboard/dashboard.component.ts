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
  @ViewChild('dashboard') dashboardHTMLElement: HTMLElement;
  @ViewChild('component') componentHTMLElement: HTMLElement;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  componentModelTypes;
  userId: string = '';
  isAdmin: boolean = false;
  searchKey: string = '';
  listDashboard: DashboardModel[];
  selectedDashboard: DashboardModel;
  filterCondition: any;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _pubSubService: PubSubService,
    private _routerService: Router,
    private _dashboardService: DashboardService,
    private _datePipe: DatePipe
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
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
