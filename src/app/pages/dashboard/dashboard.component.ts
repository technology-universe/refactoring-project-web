import { Component, OnInit, ViewChild } from '@angular/core';
import { ComponentModelType } from '@app/shared/enums/component-type.enum';
import {
  ComponentModel,
  DashboardModel,
} from '@app/shared/models/component.model';
import { PermissionService } from '../system-management/shared/services/permission.service';
import {
  GroupPermissionModel,
  UserPermissionModel,
} from '../system-management/shared/models/permission.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { FilterModalComponent } from './filter-modal/filter-modal.component';
import { Router } from '@angular/router';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  //#region Input, Output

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
  listUserPermissionGroup: UserPermissionModel[] = [];
  listPermissionGroup: GroupPermissionModel[] = [];
  selectedPermissionGroup: GroupPermissionModel;
  selectedDashboard: DashboardModel;

  //#endregion

  //#region Constructor

  constructor(
    private _permissionService: PermissionService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _pubSubService: PubSubService,
    private _routerService: Router,
    private _dashboardService: DashboardService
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
      this._loadPermissionGroupByAdmin(this.searchKey);
    } else {
      this._loadPermissionGroupByUserId(this.userId, this.searchKey);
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

  handleSubmitFilter($event) {
    const data = $event;
    if (!data) return;

    this.selectedPermissionGroup = data.selectedPermissionGroup;
    this._getListDashboardByGroupPermission(this.selectedPermissionGroup.id);
  }

  handleGoToListPage($event) {
    this._routerService.navigate(['dashboard/list']);
  }

  //#endregion

  //#region Data

  private _loadPermissionGroupByUserId(userId: string, searchKey: string) {
    this._permissionService
      .UP_getListByGroupPermission(userId, searchKey)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listUserPermissionGroup = result.data as UserPermissionModel[];
            this.listPermissionGroup = this.listUserPermissionGroup.map(
              (element) => element.permissionGroup
            );
            this.selectedPermissionGroup = this.listPermissionGroup?.[0];
            this._getListDashboardByGroupPermission(
              this.selectedPermissionGroup.id
            );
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

  private _loadPermissionGroupByAdmin(searchKey: string) {
    this._permissionService.GP_getList(searchKey).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPermissionGroup = result.data as GroupPermissionModel[];
          this.selectedPermissionGroup = this.listPermissionGroup?.[0];
          this._getListDashboardByGroupPermission(
            this.selectedPermissionGroup.id
          );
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

  private _getListDashboardByGroupPermission(permissionGroupId: string) {
    this.selectedDashboard = undefined;
    this._dashboardService
      .getListDashboardByGroupPermission(permissionGroupId)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.selectedDashboard = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this._pubSubService.onReloadRemoteListComponent(
            this.selectedDashboard
          );
        }
      );
  }

  //#endregion

  //#region Method

  //#endregion
}
