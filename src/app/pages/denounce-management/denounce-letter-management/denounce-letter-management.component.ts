
import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { CreateComponent } from './create/create.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ModalDetailComponent } from '../reused/modal-detail/modal-detail.component';
import { TableBusinessProcessComponent } from '../reused/table-business-process/table-business-process.component';
import { DenounceModalAssignComponent } from '@app/pages/denounce-management/reused/modal-assign/modal-assign.component';
import { DenounceService } from '@app/core/services/denounce/denounce.service';

@Component({
  selector: 'app-denounce-letter-management',
  templateUrl: './denounce-letter-management.component.html',
  styleUrls: ['./denounce-letter-management.component.scss']
})
export class DenounceLetterManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(TableBusinessProcessComponent)
  tableBusinessProcessComponent: TableBusinessProcessComponent;
  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(ModalDetailComponent) detailModal: ModalDetailComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild(DenounceModalAssignComponent)
  assignModal: DenounceModalAssignComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClassCode: string = 'DenounceLetter';
  objClassSubCode: string = '';
  objFields: any[] = [];
  assignees: any[] = [];

  //pagination
  page: number = 1;
  pageSize: number = 10;
  data: any[] = [];
  numOfPage: number = 0;
  searchKey: string = '';
  sortBy: string = 'createdAt';
  sortOrder: string = 'desc';
  baseStepType: string = 'currBaseStepCode';
  currBaseStepCode: string = 'DENOUNCE_RECEIVE';
  userId: string = '';

  // delete modal
  title: string =
    'denounce_management-denounce_letter_management-delete-title';
  subTitle: string =
    'denounce_management-denounce_letter_management-delete-content';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _translateService: TranslateService,
    private _layerListService: LayerListService,
    private _denounceService: DenounceService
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
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    this._getObjField();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this._getListPagingDenounceLetter();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingDenounceLetter();
  }

  handleOpenCreateModal($event) {
    this.actionModal.open(this.objFields, null, 'create');
  }

  handleOpenDetailModal($event, data) {
    const id = data?.denounceLetter?.id;
    if (!id) return;
    this.detailModal.open(this.objFields, id);
  }

  handleOpenUpdateModal($event, data) {
    const id = data?.denounceLetter?.id;
    if (!id) return;
    this.actionModal.open(this.objFields, id, 'update');
  }

  handleActionSuccess($event) {
    this.tableBusinessProcessComponent?.refresh();
    // this._getListPagingDenounceLetter();
  }

  handleOpenDeleteModal($event, item) {
    const denounceLetterId = item?.denounceLetter?.id;
    if (!denounceLetterId) return;
    const data = {
      type: 'delete',
      id: denounceLetterId,
    };
    this.deleteModal.open(data);
  }

  handleSubmitDelete($event) {
    this.deleteModal.close();
    const id = $event.id;
    if (!id) return;
    this._delete(id);
  }

  handleSaveAssign($event) {
    const data = $event;
    if (!data) return;
    this._assign(data);
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    const id = nextProcStepLink?.id;
    if (!id) return;
    this._getAssigneeDenouncePBDocProcStep(id, nextProcStepLink, item);
  }

  handleChangeTab($event) {
    this.baseStepType = $event.nextId;
    // this._getListPagingDenounceLetter();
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
            this._getListPagingDenounceLetter();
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

  private _getAssigneeDenouncePBDocProcStep(
    nextProcStepLinkId,
    nextProcStepLink,
    item
  ) {
    this._denounceService
      .getAssigneeDenouncePBDocProcStep(nextProcStepLinkId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignees = result.data;
            const assignDocs = [
              {
                documentId: item?.denounceLetter?.id,
                nextProcStepLinkId: nextProcStepLinkId,
              },
            ];
            this.assignModal.open(
              nextProcStepLink?.name,
              assignDocs,
              item,
              this.assignees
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

  private _getListPagingDenounceLetter() {
    this._denounceService
      .getListPagingDenouncePBDocProcStep(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey,
        {
          isLatest: true,
          [this.baseStepType]: this.currBaseStepCode,
          assigneeId: this.userId,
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

  private _delete(id) {
    this._denounceService.deleteDenounceLetter(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this.tableBusinessProcessComponent?.refresh();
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

  private _assign(data) {
    this._denounceService.assignDenouncePBDocProcStep(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this.assignModal.close();
          this._getListPagingDenounceLetter();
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

  getStyle(styleUI) {
    const style = JSON.parse(styleUI);
    return style;
  }

  //#endregion
}
