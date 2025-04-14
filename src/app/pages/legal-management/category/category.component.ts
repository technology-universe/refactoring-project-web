import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { CreateComponent } from './create/create.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { DetailComponent } from './detail/detail.component';
import { LegalService } from '@app/core/services/legal/legal.service';
import { MainService } from '@app/core/services/main/main.service';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Component({
  selector: 'app-category',
  templateUrl: './category.component.html',
  styleUrls: ['./category.component.scss'],
})
export class CategoryComponent implements OnInit {
  //#region Input, Output

  // action
  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(DetailComponent) detailModal: DetailComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClassCode: string = 'LegislationCategories';
  objClassSubCode: string = '';
  objFields: any[] = [];

  //pagination
  page: number = 1;
  pageSize: number = 10;
  data: any[] = [];
  numOfPage: number = 0;
  searchKey: string = '';
  sortBy: string = 'createdAt';
  sortOrder: string = 'desc';
  selectedStatus;
  listStatus = [];

  // delete modal
  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _layerListService: LayerListService,
    private _legalService: LegalService,
    private _mainService: MainService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sortOrder = data.sortOrder ? data.sortOrder : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
    this._getListLegislationCategoryStatus();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this._getListPagingLegislationCategories();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingLegislationCategories();
  }

  handleSelectStatus($event) {
    const { data } = $event;
    this.selectedStatus = data;
    this._getListPagingLegislationCategories();
  }

  handleOpenCreateModal($event) {
    this.actionModal.open(this.objFields, null, 'create');
  }

  handleOpenDetailModal($event, data) {
    this.detailModal.open(this.objFields, data);
  }

  handleOpenUpdateModal($event, data) {
    this.actionModal.open(this.objFields, data, 'update');
  }

  handleActionSuccess($event) {
    this._getListPagingLegislationCategories();
  }

  handleOpenDeleteModal($event, item) {
    const data = {
      type: 'delete',
      id: item.id,
    };
    this.deleteModal.open(data);
  }

  handleSubmitDelete($event) {
    this.deleteModal.close();
    const id = $event.id;
    if (!id) return;

    const totalItems = this.numOfPage;
    const itemsPerPage = this.pageSize;
    const isLastItem = totalItems % itemsPerPage === 1;
    const isLastPage = this.page === Math.ceil(totalItems / itemsPerPage);

    this._update(id, { status: { code: 'INACTIVE' } }).subscribe(() => {
      if (isLastItem && isLastPage && this.page > 1) {
        this.page--;
        this._getListPagingLegislationCategories();
      }
    });
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this._getListPagingLegislationCategories();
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

  private _getListLegislationCategoryStatus() {
    this._mainService
      .getListObjTypesByObjClass('LegislationCategoryStatus', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listStatus = result.data;
            this.selectedStatus = this.listStatus?.[0];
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

  private _getListPagingLegislationCategories() {
    this._legalService
      .getListPagingLegislationCategories(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey,
        {
          status: this.selectedStatus?.code ?? 'ACTIVE',
        }
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.data = data.content;
            this.numOfPage = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.changeUrl();
        }
      );
  }

  private _update(id, data) {
    return this._legalService.updateLegislationCategories(id, data).pipe(
      tap((rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._toastrService.success(result.message);
          this._getListPagingLegislationCategories();
        }
      }),
      catchError((error) => {
        this._toastrService.error(error.message);
        return throwError(error);
      })
    );
  }

  //#endregion

  //#region Method

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}
