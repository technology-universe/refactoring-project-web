import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { DashboardModel } from '@app/shared/models/component.model';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import '../../../core/extensions/string-extension';
import { TranslateService } from '@ngx-translate/core';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild(DetailComponent) detailModal: DetailComponent;
  @ViewChild(CreateComponent) createModal: CreateComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _notShowingEditorFields: string[] =
    PopupConfig.notShowingEditorFields;

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };
  page = 1;
  pageSize = 10;
  sortBy = 'name';
  sortOrder = 'asc';
  total = 0;
  listObjField: ObjectFieldModel[] = [];
  listDashboard: DashboardModel[] = [];
  title = '';
  subTitle = '';
  searchKey = '';
  dashboardCode: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _routerService: Router,
    private _basicService: BasicService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _dashboardService: DashboardService,
    private _layerListService: LayerListService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadListObjField();
    this._getListPagingDashboard();
  }

  //#endregion

  //#region Event

  handleGoToCreatePage() {
    this.createModal.open(this.listObjField, null);
  }

  handleGoToEditPage($event) {
    const id = $event.id;
    if (!id) return;

    this.createModal.open(this.listObjField, id);
  }

  handleGoToDetailPage($event) {
    const id = $event.id;
    if (!id) return;

    this.detailModal.open(this.listObjField, id);
  }

  handleGoToDesignPage($event) {
    const code = $event.code;
    const id = $event.id;
    const permissionGroupId = $event?.permissionGroup?.id;
    if (!code || !permissionGroupId) return;

    this._routerService.navigate(['dashboard/design', code], {
      queryParams: { dbId: id, pgId: permissionGroupId },
    });
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingDashboard();
  }

  handleOpenDeleteModal($event) {
    const dashboard = $event;
    this.title = 'extended-management-delete-title';
    this.subTitle = 'extended-management-delete-confirm';
    this.deleteModal.open(dashboard);
  }

  handleSubmitDelete($event) {
    this.deleteModal.close();
    const dashboard = $event as DashboardModel;
    this._delete(dashboard.id);
  }

  handleSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    this._getListPagingDashboard();
  }

  handleBack($event) {
    this._back();
  }

  handleSubmitSuccess($event) {
    this._getListPagingDashboard();
  }

  //#endregion

  //#region Data

  private _loadListObjField() {
    this._layerListService.getLayerFields('Dashboard', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
          this.listObjField = this.listObjField.filter(
            (objField) =>
              !this._notShowingEditorFields?.includes(
                objField?.code?.toLowerCase()
              )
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

  private _getListPagingDashboard() {
    this._dashboardService
      .getListPagingDashboard(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.listDashboard = data.content;
            this.total = data.totalElements;
            this.changeUrl();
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

  private _delete(id: string) {
    this._dashboardService.deleteDashboard(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._getListPagingDashboard();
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

  //#endregion

  //#region Method

  private _back() {
    this._routerService.navigate(['dashboard'], { queryParams: {} });
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sortOrder: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  //#endregion
}
