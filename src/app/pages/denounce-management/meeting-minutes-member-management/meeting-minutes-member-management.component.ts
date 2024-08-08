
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
import { DetailComponent } from './detail/detail.component';
import { ModalDetailComponent } from '../reused/modal-detail/modal-detail.component';
import { CreateMemberComponent } from './create-member/create-member.component';
import { DetailMemberComponent } from './detail-member/detail-member.component';
import { CreateDiscussComponent } from './create-discuss/create-discuss.component';
import { DenounceModalAssignComponent } from '@app/pages/denounce-management/reused/modal-assign/modal-assign.component';
import { DenounceService } from '@app/core/services/denounce/denounce.service';
@Component({
  selector: 'app-meeting-minutes-member-management',
  templateUrl: './meeting-minutes-member-management.component.html',
  styleUrls: ['./meeting-minutes-member-management.component.scss']
})
export class MeetingMinutesMemberManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(CreateDiscussComponent) actionDiscussModal: CreateDiscussComponent;
  @ViewChild(CreateMemberComponent) actionMemberModal: CreateMemberComponent;
  @ViewChild(DetailComponent) detailModal: DetailComponent;
  @ViewChild(DetailMemberComponent) detailMemberModal: DetailMemberComponent;
  @ViewChild(ModalDetailComponent)
  viewDenounceLetterModal: ModalDetailComponent;
  @ViewChild('confirmDeleteMember') deleteMemberModal: ConfirmModalComponent;
  @ViewChild('confirmDeleteDiscuss') deleteDiscussModal: ConfirmModalComponent;
  @ViewChild(DenounceModalAssignComponent)
  assignModal: DenounceModalAssignComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  denounceMMDiscussObjFields: any[] = [];
  denounceLetterObjFields: any[] = [];
  denounceUserObjFields: any[] = [];
  denounceMMDiscussMapUserObjFields: any[] = [];
  assignees: any[] = [];

  //pagination
  page: number = 1;
  pageSize: number = 10;
  data: any[] = [];
  numOfPage: number = 0;
  searchKey: string = '';
  sortBy: string = 'createdAt';
  sortOrder: string = 'desc';
  userId: string = '';

  // delete modal
  title: string =
    'denounce_management-dialogue_participant_management-delete-title';
  subTitle: string =
    'denounce_management-dialogue_participant_management-delete-content';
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
    this._getDenounceMeetingMinutesDiscussObjField();
    this._getDenounceLetterObjField();
    this._getDenounceUserObjField();
    this._getDenounceMMDiscussMapUserObjField();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this._getListPagingDenounceMeetingMinutesDiscuss();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingDenounceMeetingMinutesDiscuss();
  }

  handleOpenCreateMemberModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.actionModal.open(
      this.denounceMMDiscussMapUserObjFields,
      null,
      data,
      'create'
    );
  }

  handleOpenDetailModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.detailModal.open(
      this.denounceMMDiscussObjFields,
      this.denounceLetterObjFields,
      id
    );
  }

  handleOpenUpdateModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.actionDiscussModal.open(this.denounceMMDiscussObjFields, id, 'update');
  }

  handleOpenDeleteModal($event, item) {
    const data = {
      type: 'delete',
      id: item.id,
    };
    this.deleteDiscussModal.open(data);
  }

  handleSubmitDelete($event) {
    this.deleteDiscussModal.close();
    const id = $event.id;
    if (!id) return;
    this._deleteDenounceMeetingMinutesDiscuss(id);
  }

  handleActionSuccess($event) {
    this._getListPagingDenounceMeetingMinutesDiscuss();
  }

  handleSubmitDeleteMember($event) {
    this.deleteMemberModal.close();
    const id = $event.id;
    if (!id) return;
    this._deleteDenounceMMDiscussMapUser(id);
  }

  handleOpenDetailMemberModal($event, member) {
    const id = member?.denounceMMDiscussMapUserId;
    if (!id) return;
    this.detailMemberModal.open(
      this.denounceMMDiscussMapUserObjFields,
      this.denounceUserObjFields,
      id
    );
  }

  handleOpenUpdateMemberModal($event, member) {
    const id = member?.denounceMMDiscussMapUserId;
    if (!id) return;
    this.actionMemberModal.open(this.denounceMMDiscussMapUserObjFields, id);
  }

  handleOpenDeleteMemberModal($event, member) {
    const id = member?.denounceMMDiscussMapUserId;
    if (!id) return;
    const data = {
      type: 'delete',
      id: id,
    };
    this.deleteMemberModal.open(data);
  }

  //#endregion

  //#region Data

  private _getDenounceMeetingMinutesDiscussObjField() {
    this._layerListService
      .getLayerFields('DenounceMeetingMinutesDiscuss', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.denounceMMDiscussObjFields = result.data;
            this._getListPagingDenounceMeetingMinutesDiscuss();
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

  private _getDenounceLetterObjField() {
    this._layerListService.getLayerFields('DenounceLetter', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.denounceLetterObjFields = result.data;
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

  private _getDenounceUserObjField() {
    this._layerListService.getLayerFields('DenounceUser', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.denounceUserObjFields = result.data;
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

  private _getDenounceMMDiscussMapUserObjField() {
    this._layerListService
      .getLayerFields('DenounceMMDiscussMapUser', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.denounceMMDiscussMapUserObjFields = result.data;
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

  private _getListPagingDenounceMeetingMinutesDiscuss() {
    this._denounceService
      .getListPagingDenounceMeetingMinutesDiscuss(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.data = data.content;
            this.numOfPage = data.totalElements;
            this.changeUrl();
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

  private _deleteDenounceMeetingMinutesDiscuss(id) {
    this._denounceService.deleteDenounceMeetingMinutesDiscuss(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._getListPagingDenounceMeetingMinutesDiscuss();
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

  private _deleteDenounceMMDiscussMapUser(id) {
    this._denounceService.deleteDenounceMMDiscussMapUser(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._getListPagingDenounceMeetingMinutesDiscuss();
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

  filterObjFields(objFields) {
    return Basic.filterObjFields(objFields, ObjectFieldShowType.List);
  }

  getStyle(styleUI) {
    const style = JSON.parse(styleUI);
    return style;
  }

  getRowSpan(members) {
    const rowSpan = members && members?.length > 0 ? members?.length : 1;
    return rowSpan + 1;
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}
