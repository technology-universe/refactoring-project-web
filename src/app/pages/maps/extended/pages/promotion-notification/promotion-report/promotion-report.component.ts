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
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { Basic } from '@app/core/lib/basic';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import '../../../../../../core/extensions/string-extension';

@Component({
  selector: 'app-promotion-report',
  templateUrl: './promotion-report.component.html',
  styleUrls: ['./promotion-report.component.scss'],
})
export class PromotionReportComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  private readonly PARENT_URL =
    '/data-management/extended/PromotionNotification/';
  readonly PERMISSION_VIEW_TYPE: PermissionType = PermissionType.view;
  readonly PERMISSION_UPDATE_TYPE: PermissionType = PermissionType.update;
  readonly PERMISSION_CREATE_TYPE: PermissionType = PermissionType.create;
  readonly PERMISSION_DELETE_TYPE: PermissionType = PermissionType.delete;

  //#endregion

  //#region Variable

  promotionCode: string = '';
  currentLayer: LayerListModel = new LayerListModel();
  currentObjFields: LayerFieldsModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = '';
  showingData: any[] = [];
  notShowingFields: string[] = [
    'id',
    'promotioncode',
    'createdat',
    'updatedat',
    'statusupdat',
  ];
  totalData: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'asc';
  sortBy: string = 'Code';

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _extendedDataService: ExtendedDataService,
    private _authService: AuthService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _userPermService: UserPermissionService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.promotionCode = params.code;
      this.extendedCode = this.currentMenuRoute.replace(
        this.PARENT_URL + this.promotionCode + '/',
        ''
      );
    });

    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'Code';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.loadObjClassData();
    this.loadObjFieldsData();
    this.loadData(
      this.extendedCode,
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey
    );
  }

  //#endregion

  //#region Data

  loadObjClassData() {
    this._extendedDataService
      .getExtendedObjClassByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentLayer = result.data[0] as LayerListModel;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  loadObjFieldsData() {
    this._extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentObjFields = result.data;
            this.currentObjFields = this.currentObjFields.filter(
              (objField) =>
                !this.notShowingFields.includes(objField.code.toLowerCase())
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  loadData(
    layerCode: string,
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string
  ) {
    this.isShowLoading = true;
    const queryParams = { promotionCode: this.promotionCode };
    this._extendedDataService
      .getListPagingByQueryParams(
        layerCode,
        page,
        sort,
        sortBy,
        searchKey,
        queryParams
      )
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.showingData = data.content;
            this.totalData = data.totalElements;
            this.changeUrl();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this.isShowLoading = false;
          this._toastService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Event

  handleBack() {
    this._routerService.navigate([this.PARENT_URL], {
      queryParams: {},
    });
  }

  handleChangePage($event) {
    this.page = $event as number;
    this.loadData(
      this.extendedCode,
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey
    );
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(
      this.extendedCode,
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey
    );
  }

  handleGoToCreatePage() {
    this._routerService.navigate(
      [`${this.PARENT_URL}${this.promotionCode}/${this.extendedCode}/create`],
      { queryParams: {} }
    );
  }

  handleGoToDetailPage(id: string) {
    this._routerService.navigate(
      [
        `${this.PARENT_URL}${this.promotionCode}/${this.extendedCode}/detail`,
        id,
      ],
      { queryParams: {} }
    );
  }

  handleGoToEditPage(id: string) {
    this._routerService.navigate(
      [
        `${this.PARENT_URL}${this.promotionCode}/${this.extendedCode}/update`,
        id,
      ],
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
    let id = $event;
    this._extendedDataService.deleteData(this.extendedCode, id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('global_delete_success')
          );
          this._deleteModal.close();
          this.loadData(
            this.extendedCode,
            this.page,
            this.sort,
            this.sortBy,
            this.searchKey
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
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
    });
  }

  renderDisplayValue(objField, data) {
    const dataType = objField.dataType;
    return this._basicService.renderDisplayValue(dataType, data);
  }

  //#endregion
}
