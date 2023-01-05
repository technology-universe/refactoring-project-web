import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { GroupObjClassModel } from '@app/shared/models/main.model';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) private _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  isShowLoading: boolean = false;

  listGroupObjClass: GroupObjClassModel[];
  pageIndex: number = 1;
  pageSize: number = 10;
  totalElements: number = 0;
  sortBy: string = 'seq';
  sortOrder: string = 'asc';
  searchKey: string = '';

  title: string;
  subTitle: string;
  modalType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _mainService: MainService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.pageIndex = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sortBy = data.sortBy ? data.sortBy : 'seq';
      this.sortOrder = data.sort ? data.sort : 'asc';
    });
  }

  //#endregion

  //#region Hook

  ngOnInit() {
    this._getListPagingGroupObjClassV2();
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.pageIndex = $event as number;
    this._getListPagingGroupObjClassV2();
  }

  handleSearch($event) {
    this.pageIndex = 1;
    this.searchKey = $event.search_string;
    this._getListPagingGroupObjClassV2();
  }

  handleGoToDetailPage(id: string) {
    if (!id) return;

    this._routerService.navigate(
      ['system-management/group-obj-class-management/detail', id],
      {
        queryParams: {},
      }
    );
  }

  handleGoToCreatePage() {
    this._routerService.navigate(['system-management/group-obj-class-management/create'], {
      queryParams: {},
    });
  }

  handleGoToEditPage(id: string) {
    if (!id) return;

    this._routerService.navigate(
      ['system-management/group-obj-class-management/update', id],
      {
        queryParams: {},
      }
    );
  }

  handleOpenDeleteConfirmPopup(id: string) {
    this.title = 'obj-class-management-field_group_obj_class_delete_title';
    this.subTitle =
      'obj-class-management-field_group_obj_class_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(id);
  }

  handleSubmitDelete($event) {
    const id = $event as string;
    if (!id) return;

    this._deleteGroupObjClassV2(id);
  }

  //#endregion

  //#region Method

  private _changeUrl() {
    this._basicService.setParamsURL({
      page: this.pageIndex,
      sort: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  //#endregion

  //#region Data

  private _getListPagingGroupObjClassV2() {
    const sortBy = this.sortBy;
    const sortOrder = this.sortOrder;
    const pageIndex = this.pageIndex.toString();
    const pageSize = this.pageSize.toString();
    const searchKey = this.searchKey;

    this.isShowLoading = true;

    this._mainService
      .getListPagingGroupObjClassV2(
        sortBy,
        sortOrder,
        pageIndex,
        pageSize,
        searchKey
      )
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const listGroupObjClassPaging = result.data as ListPagingModel;
            this.listGroupObjClass =
              (listGroupObjClassPaging.content as GroupObjClassModel[]) ?? [];
            this.totalElements = listGroupObjClassPaging.totalElements;
            this._changeUrl();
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

  private _deleteGroupObjClassV2(id: string) {
    this._deleteModal.close();
    this._mainService.deleteGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._getListPagingGroupObjClassV2();
          this._toastrService.success(result.message);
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
}
