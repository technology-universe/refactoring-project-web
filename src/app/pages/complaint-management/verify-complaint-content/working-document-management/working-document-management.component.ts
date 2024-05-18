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
import { ComplaintModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ModalDetailComponent } from './modal-detail/modal-detail.component';

@Component({
  selector: 'app-working-document-management',
  templateUrl: './working-document-management.component.html',
  styleUrls: ['./working-document-management.component.scss'],
})
export class WorkingDocumentManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(ModalDetailComponent) detailModal: ModalDetailComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild(ComplaintModalAssignComponent)
  assignModal: ComplaintModalAssignComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClassCode: string = 'ComplainMeetingMinutes';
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
  complainLetterCode: string = '';

  // delete modal
  title: string = 'complaint_management-verify_complaint_content-delete-title';
  subTitle: string =
    'complaint_management-verify_complaint_content-delete-content';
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
    this._activatedRoute.params.subscribe((params) => {
      this.complainLetterCode = params.complainLetterCode;
    });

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
  }

  //#endregion

  //#region Event

  handleBack($event) {
    this.back();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this._getListPagingComplainMeetingMinutes();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingComplainMeetingMinutes();
  }

  handleOpenCreateModal($event) {
    this.actionModal.open(
      this.objFields,
      null,
      'create',
      this.complainLetterCode
    );
  }

  handleOpenDetailModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.detailModal.open(this.objFields, id);
  }

  handleOpenUpdateModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.actionModal.open(
      this.objFields,
      id,
      'update',
      this.complainLetterCode
    );
  }

  handleActionSuccess($event) {
    this._getListPagingComplainMeetingMinutes();
  }

  handleOpenDeleteModal($event, item) {
    const complainLetterId = item?.complainLetter?.id;
    if (!complainLetterId) return;
    const data = {
      type: 'delete',
      id: complainLetterId,
    };
    this.deleteModal.open(data);
  }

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
            this._getListPagingComplainMeetingMinutes();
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

  private _getListPagingComplainMeetingMinutes() {
    this._complaintService
      .getListPagingComplainMeetingMinutes(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey,
        {
          complainLetterCode: this.complainLetterCode,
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
    this._complaintService.deleteComplainMeetingMinutes(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._getListPagingComplainMeetingMinutes();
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

  back() {
    this._basicService.backToPreviousPage(
      `complaint-management/verify-complaint-content`
    );
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}
