import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { PrivacyPolicyService } from '@app/core/services/terms-privacy-policy/privacy-policy.service';
import '@app/core/extensions/string-extension';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) private _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  private readonly _OBJECT_CLASS = 'PrivacyPolicy';
  readonly ROUTE = '/system-management/privacy-policy';

  //#endregion

  //#region Variable

  private _notShowingFields: string[] =
    PopupConfig.notShowingTermsAndPrivacyPolicyFields;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listObjField: ObjectFieldModel[];
  data: any[];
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
    private _layerListService: LayerListService,
    private _privacyPolicyService: PrivacyPolicyService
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
    this._loadListObjField();
    this._getListPaging();
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.pageIndex = $event as number;
    this._getListPaging();
  }

  handleSearch($event) {
    this.pageIndex = 1;
    this.searchKey = $event.search_string;
    this._getListPaging();
  }

  handleGoToDetailPage($event) {
    const id = $event.id as string;
    if (!id) return;

    this._routerService.navigate([this.ROUTE, 'detail', id], {
      queryParams: {},
    });
  }

  handleGoToCreatePage() {
    this._routerService.navigate([this.ROUTE, 'create'], {
      queryParams: {},
    });
  }

  handleGoToEditPage($event) {
    const id = $event.id as string;
    if (!id) return;

    this._routerService.navigate([this.ROUTE, 'update', id], {
      queryParams: {},
    });
  }

  handleOpenDeleteConfirmPopup($event) {
    const id = $event.id as string;
    if (!id) return;

    this.title = 'privacy_policy-management_delete_title';
    this.subTitle = 'privacy_policy-management_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(id);
  }

  handleSubmitDelete($event) {
    const id = $event as string;
    if (!id) return;

    this._delete(id);
  }

  //#endregion

  //#region Data

  private _loadListObjField() {
    this._layerListService.getLayerFields(this._OBJECT_CLASS, '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
          this.listObjField = this.listObjField.filter(
            (objField) =>
              !this._notShowingFields?.includes(objField?.code?.toLowerCase())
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

  private _getListPaging() {
    const sortBy = this.sortBy;
    const sortOrder = this.sortOrder;
    const pageIndex = this.pageIndex;
    const pageSize = this.pageSize;
    const searchKey = this.searchKey;

    this._privacyPolicyService
      .getListPaging(pageIndex, pageSize, sortBy, sortOrder, searchKey)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.data = data?.content ?? [];
            this.totalElements = data.totalElements;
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

  private _delete(id: string) {
    this._deleteModal.close();
    this._privacyPolicyService.delete(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._getListPaging();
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

  //#region Method

  private _changeUrl() {
    this._basicService.setParamsURL({
      page: this.pageIndex,
      sort: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.pageIndex - 1) + (index + 1);
  }

  renderDisplayValue(objField, item) {
    const data = item?.[objField?.code?.toLowerFirstLetter()];
    if (!data) return;

    const dataType = objField.dataType;

    if (dataType.toLowerCase() === 'objtype') {
      return data?.name;
    }

    return this._basicService.renderDisplayValue(dataType, data);
  }

  //#endregion
}
