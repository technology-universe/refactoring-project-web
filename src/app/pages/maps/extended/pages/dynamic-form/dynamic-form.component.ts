import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import {
  LayerFieldsModel,
  LayerListModel,
} from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { SailorManageModel } from '../../shared/models/extended-data.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ObjFieldDynModel } from '@app/shared/models/main.model';
import { tap } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
@Component({
  selector: 'app-dynamic-form',
  templateUrl: './dynamic-form.component.html',
  styleUrls: ['./dynamic-form.component.scss'],
})
export class DynamicFormComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  private readonly _DYN_FUNC_MODULE_CODES = FuncModuleCode.FMITDE;

  readonly ROUTE_EXTEND_ROOT = 'data-management/extended';
  readonly ROUTE_DYNAMIC_FORM = this.ROUTE_EXTEND_ROOT + '/dynamic-form';

  //#endregion

  //#region Variable

  dynamicObjClassCode: string;
  dynamicObjClass: LayerListModel = new LayerListModel();
  dynamicObjFields: ObjFieldDynModel[] = [];
  showingData: SailorManageModel[] = [];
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
    private _userPermService: UserPermissionService,
    private _dynamicService: DynamicService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
    this._activatedRoute.params.subscribe((params) => {
      this.dynamicObjClassCode = params.code;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    combineLatest([
      this._loadObjClass(),
      this._loadObjFields(),
      this._loadData(),
    ]).subscribe(
      (rs) => {
        for (const item of this.showingData) {
          this._basicService.convertViewDataToEditData(
            item,
            this.dynamicObjFields
          );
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
    this.loadData();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData();
  }

  handleGoToCreatePage() {
    this._routerService.navigate(
      [`${this.ROUTE_DYNAMIC_FORM}/${this.dynamicObjClassCode}/create`],
      { queryParams: {} }
    );
  }

  handleGoToDetailPage(id: string) {
    this._routerService.navigate(
      [`${this.ROUTE_DYNAMIC_FORM}/${this.dynamicObjClassCode}/detail`, id],
      { queryParams: {} }
    );
  }

  handleGoToEditPage(id: string) {
    this._routerService.navigate(
      [`${this.ROUTE_DYNAMIC_FORM}/${this.dynamicObjClassCode}/update`, id],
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

  //#endregion

  //#region Data

  private _loadObjClass() {
    return this._dynamicService
      .getListObjectClass(
        'code',
        'asc',
        this.dynamicObjClassCode,
        '',
        this._DYN_FUNC_MODULE_CODES
      )
      .pipe(
        tap((rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.dynamicObjClass = result.data[0] as LayerListModel;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadObjFields() {
    return this._dynamicService
      .getListObjectField(
        'seqNum',
        'asc',
        this.dynamicObjClassCode,
        '',
        this._DYN_FUNC_MODULE_CODES
      )
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.dynamicObjFields = result.data;
            this.dynamicObjFields = this.dynamicObjFields.filter(
              (objField) => objField?.componentUI
            );
            // this.dynamicObjFields = this.dynamicObjFields.filter(objField => objField?.componentUI && objField?.[ObjectFieldShowType.List]);
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadData() {
    return this._dynamicService
      .getListPagingObject(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.dynamicObjClassCode,
        '',
        this._DYN_FUNC_MODULE_CODES,
        this.searchKey
      )
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.showingData = data.content;
            this.totalData = data.totalElements;
          }
        })
      );
  }

  private _submitDelete(id: string) {
    this._dynamicService
      .deleteObject(
        id,
        this.dynamicObjClassCode,
        '',
        this._DYN_FUNC_MODULE_CODES
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_delete_success')
            );
            this._deleteModal.close();
            this.loadData();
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

  loadData() {
    this._loadData().subscribe(
      (rs) => {
        for (const item of this.showingData) {
          this._basicService.convertViewDataToEditData(
            item,
            this.dynamicObjFields
          );
        }
        this.changeUrl();
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  back() {
    this._routerService.navigate([this.ROUTE_EXTEND_ROOT], {
      queryParams: {},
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
