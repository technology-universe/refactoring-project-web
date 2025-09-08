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
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { environment } from '@env/environment';
@Component({
  selector: 'app-product-self-declaration-profile',
  templateUrl: './product-self-declaration-profile.component.html',
  styleUrls: ['./product-self-declaration-profile.component.scss'],
})
export class ProductSelfDeclarationProfileComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  readonly ROUTE_EXTEND_ROOT = 'data-management/extended';

  //#endregion

  //#region Variable

  objClassCode: string = 'ProductSelfDeclarationProfile';
  objClass: LayerListModel = new LayerListModel();
  objFields: ObjectFieldModel[] = [];
  showingData: any[] = [];
  totalData: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  year: string;
  years: string[] = Array.from(
    { length: 51 },
    (_, i) => new Date().getFullYear() - i
  ).map(String);
  environment = environment;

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
    private _userPermService: UserPermissionService,
    private _extendedDataService: ExtendedDataService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.year = data.year ? data.year : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const apis = [
      this._loadObjClass(),
      this._loadObjFields(),
      this._loadExtendedData(),
    ].filter(Boolean);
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

  handleChangeYear(year: string) {
    this._loadData();
  }

  handleGoToCreatePage() {
    this._routerService.navigate(
      [this.ROUTE_EXTEND_ROOT, this.objClassCode, 'create'].filter(
        (item) => item !== undefined && item !== null
      ),
      { queryParams: {} }
    );
  }

  handleGoToDetailPage(id: string) {
    this._routerService.navigate(
      [this.ROUTE_EXTEND_ROOT, this.objClassCode, 'detail', id].filter(
        (item) => item !== undefined && item !== null
      ),
      { queryParams: {} }
    );
  }

  handleGoToEditPage(id: string) {
    this._routerService.navigate(
      [this.ROUTE_EXTEND_ROOT, this.objClassCode, 'update', id].filter(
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

  handleBack($event) {
    this.back();
  }

  handleImportComplete() {
    this._loadData();
  }

  //#endregion

  //#region Data

  private _loadObjClass() {
    return this._extendedDataService
      .getObjClassByCodeAndSubCode(this.objClassCode, '')
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.objClass = result.data[0];
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadObjFields() {
    return this._extendedDataService
      .getListObjFieldsByCode(this.objClassCode)
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.objFields = result.data.filter(
              (item: ObjectFieldModel) =>
                item?.[ObjectFieldShowType.List] &&
                item.code !== 'SelfDeclaredProducts'
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadExtendedData(queryParams = {}) {
    return this._extendedDataService
      .getListPagingByQueryParams(
        this.objClassCode ?? '',
        this.page,
        this.sort,
        this.sortBy,
        this.searchKey,
        { year: this.year, ...queryParams }
      )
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
    this._extendedDataService.deleteData(this.objClassCode, id).subscribe(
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

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
      year: this.year,
    });
  }

  back() {
    this._routerService.navigate(
      [this.ROUTE_EXTEND_ROOT, this.objClass].filter(
        (item) => item !== undefined && item !== null
      ),
      {
        queryParams: {},
      }
    );
  }

  formatDateTime(datetime: string) {
    let data = Basic.formatDateTime(datetime);
    let date = data.split(' ');
    if (date.length === 1) return date[0];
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
