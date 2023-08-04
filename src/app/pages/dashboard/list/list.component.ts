import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { BasicService } from '@app/core/services/basic/basic.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { DashboardModel } from '@app/shared/models/component.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) deleteModal;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };
  page = 1;
  pageSize = 10;
  listDashboard: DashboardModel[] = [];
  title = '';
  subTitle = '';
  searchKey = '';

  //#endregion

  //#region Constructor

  constructor(
    private _routerService: Router,
    private _pubSubService: PubSubService,
    private _basicService: BasicService
  ) {
    this._pubSubService.onReloadListDashboardSubjectEvent.subscribe((data) => {
      this.listDashboard = data;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData();
  }

  //#endregion

  //#region Event

  handleGoToCreatePage() {
    this._routerService.navigate(['dashboard/create']);
  }

  handleGoToEditPage($event) {
    const id = $event.id;
    if (!id) return;

    this._routerService.navigate(['dashboard/update', id]);
  }

  handleGoToPreviewPage($event) {
    const id = $event.id;
    if (!id) return;

    this._routerService.navigate(['dashboard/preview', id]);
  }

  handleGoToDesignPage($event) {
    const id = $event.id;
    if (!id) return;

    this._routerService.navigate(['dashboard/design', id]);
  }

  handleChangePage($event) {
    this.page = $event as number;
  }

  handleOpenDeleteModal($event) {
    const dashboard = $event;
    this.title = 'extended-management-delete-title';
    this.subTitle = 'extended-management-delete-confirm';
    this.deleteModal.open(dashboard);
  }

  handleSubmitDelete($event) {
    this.deleteModal.close();
    const dashboard = $event;
    this._pubSubService.onDeleteDashboard(dashboard);
  }

  handleSearch($event) {
    const searchKey = decodeURIComponent($event.search_string);
    this.listDashboard = this._pubSubService.filterListDashboard(searchKey);
  }

  handleBack($event) {
    this._back();
  }

  //#endregion

  //#region Data

  private _loadData() {
    const listDashboard = this._pubSubService.getListDashboard();
    this.listDashboard = this._pubSubService.sortListDashboard(listDashboard);
  }

  //#endregion

  //#region Method

  private _back() {
    // this._basicService.backToPreviousPage('dashboard/');
    this._routerService.navigate(['dashboard'], { queryParams: {} });
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  //#endregion
}
