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
import { ComplaintModalAssignComponent } from '../reused/modal-assign/modal-assign.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { DetailComponent } from './detail/detail.component';
import { ModalDetailComponent } from '../reused/modal-detail/modal-detail.component';
import { CreateMemberComponent } from './create-member/create-member.component';
import { DetailMemberComponent } from './detail-member/detail-member.component';
import { CreateDiscussComponent } from './create-discuss/create-discuss.component';

@Component({
  selector: 'app-meeting-minutes-member-management',
  templateUrl: './meeting-minutes-member-management.component.html',
  styleUrls: ['./meeting-minutes-member-management.component.scss'],
})
export class MeetingMinutesMemberManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(CreateDiscussComponent) actionDiscussModal: CreateDiscussComponent;
  @ViewChild(CreateMemberComponent) actionMemberModal: CreateMemberComponent;
  @ViewChild(DetailComponent) detailModal: DetailComponent;
  @ViewChild(DetailMemberComponent) detailMemberModal: DetailMemberComponent;
  @ViewChild(ModalDetailComponent)
  viewComplainLetterModal: ModalDetailComponent;
  @ViewChild('confirmDeleteMember') deleteMemberModal: ConfirmModalComponent;
  @ViewChild('confirmDeleteDiscuss') deleteDiscussModal: ConfirmModalComponent;
  @ViewChild(ComplaintModalAssignComponent)
  assignModal: ComplaintModalAssignComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  complainMMDiscussObjFields: any[] = [];
  complainLetterObjFields: any[] = [];
  complainUserObjFields: any[] = [];
  complainMMDiscussMapUserObjFields: any[] = [];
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
    'complaint_management-dialogue_participant_management-delete-title';
  subTitle: string =
    'complaint_management-dialogue_participant_management-delete-content';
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
    private _complaintService: ComplaintService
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
    this._getComplainMeetingMinutesDiscussObjField();
    this._getComplainLetterObjField();
    this._getComplainUserObjField();
    this._getComplainMMDiscussMapUserObjField();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this._getListPagingComplainMeetingMinutesDiscuss();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingComplainMeetingMinutesDiscuss();
  }

  handleOpenCreateMemberModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.actionModal.open(
      this.complainMMDiscussMapUserObjFields,
      null,
      data,
      'create'
    );
  }

  handleOpenDetailModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.detailModal.open(
      this.complainMMDiscussObjFields,
      this.complainLetterObjFields,
      id
    );
  }

  handleOpenUpdateModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.actionDiscussModal.open(this.complainMMDiscussObjFields, id, 'update');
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
    this._deleteComplainMeetingMinutesDiscuss(id);
  }

  handleActionSuccess($event) {
    this._getListPagingComplainMeetingMinutesDiscuss();
  }

  handleSubmitDeleteMember($event) {
    this.deleteMemberModal.close();
    const id = $event.id;
    if (!id) return;
    this._deleteComplainMMDiscussMapUser(id);
  }

  handleOpenDetailMemberModal($event, member) {
    const id = member?.complainMMDiscussMapUserId;
    if (!id) return;
    this.detailMemberModal.open(
      this.complainMMDiscussMapUserObjFields,
      this.complainUserObjFields,
      id
    );
  }

  handleOpenUpdateMemberModal($event, member) {
    const id = member?.complainMMDiscussMapUserId;
    if (!id) return;
    this.actionMemberModal.open(this.complainMMDiscussMapUserObjFields, id);
  }

  handleOpenDeleteMemberModal($event, member) {
    const id = member?.complainMMDiscussMapUserId;
    if (!id) return;
    const data = {
      type: 'delete',
      id: id,
    };
    this.deleteMemberModal.open(data);
  }

  //#endregion

  //#region Data

  private _getComplainMeetingMinutesDiscussObjField() {
    this._layerListService
      .getLayerFields('ComplainMeetingMinutesDiscuss', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.complainMMDiscussObjFields = result.data;
            this._getListPagingComplainMeetingMinutesDiscuss();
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

  private _getComplainLetterObjField() {
    this._layerListService.getLayerFields('ComplainLetter', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.complainLetterObjFields = result.data;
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

  private _getComplainUserObjField() {
    this._layerListService.getLayerFields('ComplainUser', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.complainUserObjFields = result.data;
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

  private _getComplainMMDiscussMapUserObjField() {
    this._layerListService
      .getLayerFields('ComplainMMDiscussMapUser', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.complainMMDiscussMapUserObjFields = result.data;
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

  private _getListPagingComplainMeetingMinutesDiscuss() {
    this._complaintService
      .getListPagingComplainMeetingMinutesDiscuss(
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

  private _deleteComplainMeetingMinutesDiscuss(id) {
    this._complaintService.deleteComplainMeetingMinutesDiscuss(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._getListPagingComplainMeetingMinutesDiscuss();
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

  private _deleteComplainMMDiscussMapUser(id) {
    this._complaintService.deleteComplainMMDiscussMapUser(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._getListPagingComplainMeetingMinutesDiscuss();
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

  filterComplainMMDiscussObjFields(objFields) {
    return objFields.filter((item) => item.code?.toLowerCase() === 'title');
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
