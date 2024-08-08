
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
import { DetailComponent } from './detail/detail.component';
import { ContentModalComponent } from '@app/pages/denounce-management/meeting-minutes-result-management/content-modal/content-modal.component';
import { FileUploadModalV2Component } from '@app/pages/denounce-management/meeting-minutes-result-management/file-upload-modal-v2/file-upload-modal-v2.component';
import { DenounceService } from '@app/core/services/denounce/denounce.service';

@Component({
  selector: 'app-meeting-minutes-result-management',
  templateUrl: './meeting-minutes-result-management.component.html',
  styleUrls: ['./meeting-minutes-result-management.component.scss']
})
export class MeetingMinutesResultManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(DetailComponent) detailModal: DetailComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild(ContentModalComponent) contentModal: ContentModalComponent;
  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalV2Component;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClassCode: string = 'DenounceMeetingMinutesDiscussResult';
  objClassSubCode: string = '';
  objFields: any[] = [];
  denounceLetterObjFields: any[] = [];
  contentObjFields: any[] = [];
  assignees: any[] = [];

  //pagination
  page: number = 1;
  pageSize: number = 10;
  data: any[] = [];
  numOfPage: number = 0;
  searchKey: string = '';
  sortBy: string = 'createdAt';
  sortOrder: string = 'desc';
  fileType = 'DenounceLetterFile';
  attachedFiles: any[] = [];

  // delete modal
  title: string =
    'denounce_management-dialogue_result_management-delete_result-title';
  subTitle: string =
    'denounce_management-dialogue_result_management-delete_result-content';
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
    this._getObjField();
    this._getDenounceLetterObjField();
    this._getDenounceMeetingMinutesDiscussContentObjField();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this._getListPagingDenounceMeetingMinutesDiscussResult();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingDenounceMeetingMinutesDiscussResult();
  }

  handleOpenCreateModal($event) {
    this.actionModal.open(this.objFields, null, 'create');
  }

  handleOpenContentModal($event, data) {
    const id = data?.denounceMeetingMinutesDiscuss?.id;
    if (!id) return;
    this.contentModal.open(this.contentObjFields, id);
  }

  handleOpenDetailModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.detailModal.open(this.denounceLetterObjFields, id);
  }

  handleOpenUpdateModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.actionModal.open(this.objFields, id, 'update');
  }

  handleActionSuccess($event) {
    this._getListPagingDenounceMeetingMinutesDiscussResult();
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
    this._delete(id);
  }

  handleOpenUploadFileModal($event, data) {
    const denounceMeetingMinutesDiscussId =
      data?.denounceMeetingMinutesDiscuss?.id;
    if (!denounceMeetingMinutesDiscussId) return;
    this._getDenounceMeetingMinutesDiscuss(denounceMeetingMinutesDiscussId);
  }

  handleSubmitAttachedFiles($event) {
    const denounceLetterCode = $event?.denounceLetterCode;
    if (!denounceLetterCode) return;

    this.attachedFiles = [...$event?.files];

    const files =
      this.attachedFiles?.map((attachedFiles) => ({
        FileName: attachedFiles.fileName,
        Name: attachedFiles.name,
        FileSize: attachedFiles.fileSize.toString(),
        FileType: this.fileType,
        FileURL: attachedFiles.downloadFileURI,
      })) ?? [];

    const data = {
      letterCode: denounceLetterCode,
      files: files,
    };
    this._decisionDenouncePBDocProcStep(data);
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
            this._getListPagingDenounceMeetingMinutesDiscussResult();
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

  private _getDenounceMeetingMinutesDiscussContentObjField() {
    this._layerListService
      .getLayerFields('DenounceMeetingMinutesDiscussContent', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.contentObjFields = result.data;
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

  private _getListPagingDenounceMeetingMinutesDiscussResult() {
    this._denounceService
      .getListPagingDenounceMeetingMinutesDiscussResult(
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

  private _getDenounceMeetingMinutesDiscuss(id) {
    this._denounceService.getDenounceMeetingMinutesDiscuss(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data;
          const denounceLetterCode = data?.denounceLetterCode;
          const modalTitle = 'Đính kèm file';
          const title = '';
          const subTitle = '';
          this._attachFileModal.open(
            denounceLetterCode,
            modalTitle,
            title,
            subTitle
          );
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

  private _decisionDenouncePBDocProcStep(data) {
    this._denounceService.decisionDenouncePBDocProcStep(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.attachedFiles = [];
      }
    );
  }

  private _delete(id) {
    this._denounceService
      .deleteDenounceMeetingMinutesDiscussResult(id)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_delete_success')
            );
            this._getListPagingDenounceMeetingMinutesDiscussResult();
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
