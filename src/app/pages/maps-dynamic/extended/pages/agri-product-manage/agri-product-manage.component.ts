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
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { AgriProductManageModel } from '../../shared/models/extended-data.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import '../../../../../core/extensions/string-extension';
import { PopupConfig } from '@app/reused/shared/config/popup.config';

@Component({
  selector: 'app-agri-product-manage',
  templateUrl: './agri-product-manage.component.html',
  styleUrls: ['./agri-product-manage.component.scss'],
})
export class AgrialProductManageComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  readonly PERMISSION_VIEW_TYPE: PermissionType = PermissionType.view;
  readonly PERMISSION_UPDATE_TYPE: PermissionType = PermissionType.update;
  readonly PERMISSION_CREATE_TYPE: PermissionType = PermissionType.create;
  readonly PERMISSION_DELETE_TYPE: PermissionType = PermissionType.delete;

  //#endregion

  //#region Variable

  currentLayer: LayerListModel = new LayerListModel();
  currentObjFields: LayerFieldsModel[] = [];
  hiddenFields = ['Id', 'Files', 'CreatedAt', 'UpdatedAt'];

  currentMenuRoute: string = Basic.getLocationPathName();
  extendedParentCode: string = '';
  extendedCode: string = '';
  showingData: AgriProductManageModel[] = [];
  totalData: number = 0;
  listAgrialIndustrialFacility: any[];
  selectedAgrialIndustrialFacility: any;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  title: string;
  subTitle: string;
  modalType: string;
  _notShowingEditorFields: string[] =
    PopupConfig.notShowingExtendedFieldsAgriProductManageMain;

  //#endregion

  //#region Constructor

  constructor(
    private _extendedDataService: ExtendedDataService,
    private _authService: AuthService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _userPermService: UserPermissionService,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService
  ) {
    this._activatedRoute.params.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';

      let pathName = this.currentMenuRoute;
      this.extendedCode = pathName.substring(pathName.lastIndexOf('/') + 1);

      const pathParentName = pathName.replace('/' + this.extendedCode, '');
      this.extendedParentCode = pathParentName.substring(
        pathParentName.lastIndexOf('/') + 1
      );
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadObjClassData();
    this._loadObjFieldsData();
    this._loadData();
    this._loadAgrialIndustrialFacilityData();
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
      [`data-management/extended/${this.extendedCode}/create`],
      { queryParams: {} }
    );
  }

  handleGoToDetailPage(id: string) {
    this._routerService.navigate(
      [`data-management/extended/${this.extendedCode}/detail`, id],
      { queryParams: {} }
    );
  }

  handleGoToEditPage(id: string) {
    this._routerService.navigate(
      [`data-management/extended/${this.extendedCode}/update`, id],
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

  handleSelectAgrialIndustrialFacility($event) {
    this.selectedAgrialIndustrialFacility = $event.data;

    const queryParams = {
      code: this.selectedAgrialIndustrialFacility?.code ?? '',
    };

    this._loadData(queryParams);
  }

  //#endregion

  //#region Data

  private _loadObjClassData() {
    this._extendedDataService
      .getExtendedObjClassByCode(this.extendedCode ?? '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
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

  private _loadObjFieldsData() {
    this._extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.currentObjFields = result.data;
            this.currentObjFields = this.currentObjFields.filter(
              (objField) => !this.hiddenFields.includes(objField.code)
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

  private _loadData(queryParams = {}) {
    this.isShowLoading = true;
    this._extendedDataService
      .getListPagingByQueryParams(
        this.extendedCode ?? '',
        this.page,
        this.sort,
        this.sortBy,
        this.searchKey,
        queryParams
      )
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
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

  private _loadAgrialIndustrialFacilityData(queryParams = {}) {
    this._extendedDataService
      .getListLinkDataByCode('AgrialIndustrialFacility', '', 'asc', 'name')
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            const allItem = {
              code: '',
              name: 'Tất cả',
            };
            this.selectedAgrialIndustrialFacility = allItem;
            this.listAgrialIndustrialFacility = [
              allItem,
              ...result.data.map((element) => {
                element.name = `[${element.code}] ${element.name}`;
                return element;
              }),
            ];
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

  private _submitDelete(id: string) {
    this._extendedDataService.deleteData(this.extendedCode, id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._toastService.success(
            this._translateService.instant('global_delete_success')
          );
          this._deleteModal.close();
          this._loadData();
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

  back() {
    this._routerService.navigate([`data-management/extended`], {
      queryParams: {},
    });
  }

  formatDateTime(datetime: string) {
    let data = Basic.formatDateTime(datetime);
    let date = data.split(' ');
    if (date.length === 1) return date[0];
    else return date[1];
  }

  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel();
    for (let field of this.currentObjFields) {
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    return objField.name;
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  renderDisplayValue(objField, data) {
    const dataType = objField.dataType;
    return this._basicService.renderDisplayValue(dataType, data);
  }

  //#endregion
}
