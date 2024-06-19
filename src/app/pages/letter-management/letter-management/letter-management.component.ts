import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { CacheAll } from '@app/core/lib/cache';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LetterService } from '@app/core/services/letter/letter.service';
import { CreateComponent } from '@app/pages/letter-management/letter-management/create/create.component';
import { LetterModalAssignComponent } from '@app/pages/letter-management/reused/modal-assign/modal-assign.component';
import { ModalDetailComponent } from '@app/pages/letter-management/reused/modal-detail/modal-detail.component';
import { TableBusinessProcessComponent } from '@app/pages/letter-management/reused/table-business-process/table-business-process.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-letter-management',
  templateUrl: './letter-management.component.html',
  styleUrls: ['./letter-management.component.scss'],
})
export class LetterManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(TableBusinessProcessComponent)
  tableBusinessProcessComponent: TableBusinessProcessComponent;
  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(ModalDetailComponent) detailModal: ModalDetailComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild(LetterModalAssignComponent)
  assignModal: LetterModalAssignComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClassCode: string = 'PBLetter';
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
  currBaseStepCode: string = 'LTR_RECEIVE';
  userId: string = '';
  showForwardButton: boolean = true;

  // delete modal
  title: string = 'letter_management-letter_management-delete-title';
  subTitle: string = 'letter_management-letter_management-delete-content';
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
    private _letterService: LetterService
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
    this._getListPagingPBLetter();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingPBLetter();
  }

  handleOpenCreateModal($event) {
    this.actionModal.open(this.objFields, null, 'create');
  }

  handleOpenDetailModal($event, data) {
    const id = data?.letter?.id;
    if (!id) return;
    this.detailModal.open(this.objFields, id);
  }

  handleOpenUpdateModal($event, data) {
    const id = data?.letter?.id;
    if (!id) return;
    this.actionModal.open(this.objFields, id, 'update');
  }

  handleActionSuccess($event) {
    this.tableBusinessProcessComponent?.refresh();
    // this._getListPagingPBLetter();
  }

  handleOpenDeleteModal($event, item) {
    const PBLetterId = item?.letter?.id;
    if (!PBLetterId) return;
    const data = {
      type: 'delete',
      id: PBLetterId,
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
    this._getAssigneePBLetterDocProcStep(id, nextProcStepLink, item);
  }

  handleChangeTab($event) {
    this.baseStepType = $event.nextId;
    // this._getListPagingPBLetter();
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
            this._getListPagingPBLetter();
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

  private _getAssigneePBLetterDocProcStep(
    nextProcStepLinkId,
    nextProcStepLink,
    item
  ) {
    this._letterService
      .getAssigneePBLetterDocProcStep(nextProcStepLinkId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignees = result.data;
            const assignLetters = [
              {
                LetterId: item?.PBLetter?.id,
                nextProcStepLinkId: nextProcStepLinkId,
              },
            ];
            this.assignModal.open(
              nextProcStepLink?.name,
              assignLetters,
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

  private _getListPagingPBLetter() {
    this._letterService
      .getListPagingPBLetterDocProcStep(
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
    this._letterService.deletePBLetter(id).subscribe(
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
    this._letterService.assignPBLetterDocProcStep(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._getListPagingPBLetter();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.assignModal.close();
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
