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

@Component({
  selector: 'app-meeting-minutes-discuss-management',
  templateUrl: './meeting-minutes-discuss-management.component.html',
  styleUrls: ['./meeting-minutes-discuss-management.component.scss'],
})
export class MeetingMinutesManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(DetailComponent) detailModal: DetailComponent;
  @ViewChild(ModalDetailComponent)
  viewComplainLetterModal: ModalDetailComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild(ComplaintModalAssignComponent)
  assignModal: ComplaintModalAssignComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClassCode: string = 'ComplainMeetingMinutesDiscuss';
  objClassSubCode: string = '';
  objFields: any[] = [];
  complainLetterObjFields: any[] = [];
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
    'complaint_management-complain_letter_management-delete-title';
  subTitle: string =
    'complaint_management-complain_letter_management-delete-content';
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
    this._getObjField();
    this._getComplainLetterObjField();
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

  handleOpenCreateModal($event) {
    this.actionModal.open(this.objFields, null, 'create');
  }

  handleOpenDetailModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.detailModal.open(this.objFields, this.complainLetterObjFields, id);
  }

  handleOpenUpdateModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.actionModal.open(this.objFields, id, 'update');
  }

  handleActionSuccess($event) {
    this._getListPagingComplainMeetingMinutesDiscuss();
  }

  handleOpenDeleteModal($event, item) {
    const data = {
      type: 'delete',
      id: item.id,
    };
    this.deleteModal.open(data);
  }

  // handleOpenViewComplainLetterModal($event, item) {
  //   const code = item?.complainLetterCode;
  //   if (!code) return;
  //   this.viewComplainLetterModal.open(this.objFields, code);
  // }

  handleSubmitDelete($event) {
    this.deleteModal.close();
    const id = $event.id;
    if (!id) return;
    this._delete(id);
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

  private _getAssigneeComplainPBDocProcStep(
    nextProcStepLinkId,
    nextProcStepLink,
    item
  ) {
    // this._complaintService
    //   .getAssigneeComplainPBDocProcStep(nextProcStepLinkId)
    //   .subscribe(
    //     (rs) => {
    //       let result = rs as ApiReturnModel;
    //       if (result.code == 0) {
    //         this.assignees = result.data;
    //         const assignDocs = [
    //           {
    //             documentId: item?.complainLetter?.id,
    //             nextProcStepLinkId: nextProcStepLinkId,
    //           },
    //         ];
    //         this.assignModal.open(
    //           nextProcStepLink?.name,
    //           assignDocs,
    //           item,
    //           this.assignees
    //         );
    //       } else {
    //         if (!this._authService.checkInvalidResponse(result))
    //           this._toastrService.error(result.message);
    //       }
    //     },
    //     (error) => {
    //       this._toastrService.error(error.message);
    //     }
    //   );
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

  private _delete(id) {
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

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}
