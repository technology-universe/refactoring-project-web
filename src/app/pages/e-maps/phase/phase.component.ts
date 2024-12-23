import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { tap } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ELayerListService } from '@app/core/services/layerlist/e-laylerlist.service';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'app-phase',
  templateUrl: './phase.component.html',
  styleUrls: ['./phase.component.scss'],
})
export class PhaseComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  readonly ROUTE_EXTEND_ROOT = 'e-data-management/phase';

  //#endregion

  //#region Variable

  objClassCode: string = 'ITP_Phase';
  objFields: ObjectFieldModel[] = [];
  showingData: any[] = [];
  totalData: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  title: string;
  subTitle: string;
  modalType: string;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _eLayerListService: ELayerListService,
    private _mainService: MainService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const apis = [this._loadObjFields(), this._loadExtendedData()].filter(
      Boolean
    );
    combineLatest(apis).subscribe(
      (rs) => {
        for (const item of this.showingData) {
          this._basicService.convertViewDataToEditData(item, this.objFields);
        }
        this.changeUrl();
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData();
  }

  handleGoToCreatePage() {
    this._routerService.navigate(
      [this.ROUTE_EXTEND_ROOT, 'create'].filter(
        (item) => item !== undefined && item !== null
      ),
      { queryParams: {} }
    );
  }

  handleGoToDetailPage(id: string) {
    this._routerService.navigate(
      [this.ROUTE_EXTEND_ROOT, 'detail', id].filter(
        (item) => item !== undefined && item !== null
      ),
      { queryParams: {} }
    );
  }

  handleGoToEditPage(id: string) {
    this._routerService.navigate(
      [this.ROUTE_EXTEND_ROOT, 'update', id].filter(
        (item) => item !== undefined && item !== null
      ),
      { queryParams: {} }
    );
  }

  handleOpenDeleteModal(id: string) {
    this.title = 'global_delete_title';
    this.subTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(id);
  }

  handleSubmitDelete($event) {
    const id = $event;
    if (!id) return;
    this._submitDelete(id);
  }

  //#endregion

  //#region Data

  private _loadObjFields() {
    return this._mainService.getListObjFields(this.objClassCode).pipe(
      tap((rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data.filter(
            (item: ObjectFieldModel) => item?.[ObjectFieldShowType.List]
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      })
    );
  }

  private _loadExtendedData(queryParams = {}) {
    return this._eLayerListService
      .loadPhaseListPaging(this.page, this.pageSize, this.sort, this.sortBy, {
        searchKey: this.searchKey,
        ...queryParams,
      })
      .pipe(
        tap(
          (rs) => {
            let result = rs as ApiReturnModel;
            if (result.code === 0) {
              let data = result.data as ListPagingModel;
              this.showingData = data.content;
              this.totalData = data.totalElements;
              this.changeUrl();
            } else {
              if (!this._authService.checkInvalidResponse(result))
                this._toastrService.error(result.message);
            }
          },
          (error) => {
            this._toastrService.error(error.message);
          }
        )
      );
  }

  private _loadData(queryParams = {}) {
    this._loadExtendedData(queryParams).subscribe();
  }

  private _submitDelete(id: string) {
    this._eLayerListService.delete(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._deleteModal.close();
          this._loadData();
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

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  formatDateTime(datetime: string) {
    let data = Basic.formatDateTime(datetime);
    let date = data.split(' ');
    if (date.length == 1) return date[0];
    else return date[1];
  }

  checkArray(header: any, data: any) {
    let obj = data[Basic.lowercaseFirstLetter(header.code)];
    if (Array.isArray(obj)) {
      return true;
    }
    return false;
  }

  renderValueByHeader(header: any, data: any) {
    let obj = data[Basic.lowercaseFirstLetter(header.code)]
      ? data[Basic.lowercaseFirstLetter(header.code)]
      : '';
    if (Array.isArray(obj)) {
      if (obj.length > 0) {
        let returnVal = '';
        for (let data of obj) {
          if (returnVal == '') returnVal = returnVal.concat(data.name);
          else returnVal = returnVal.concat('<br>' + data.name);
        }
        return returnVal;
      }
    }
    if (obj instanceof Object) {
      return obj.name;
    }
    if (
      obj &&
      header.dataType &&
      header.dataType.toLowerCase().includes('date')
    ) {
      return Basic.formatDateTime(obj);
    }
    return obj;
  }

  //#endregion
}
