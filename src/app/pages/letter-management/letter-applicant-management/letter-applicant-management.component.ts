import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LetterService } from '@app/core/services/letter/letter.service';
import { DetailComponent } from './detail/detail.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { CreateComponent } from './create/create.component';

@Component({
  selector: 'app-letter-applicant-management',
  templateUrl: './letter-applicant-management.component.html',
  styleUrls: ['./letter-applicant-management.component.scss']
})
export class LetterApplicantManagementComponent implements OnInit {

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

  objClassCode: string = 'PBLetterApplicant';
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

  // delete modal
  title: string = 'letter_management-letter_management-delete-title';
  subTitle: string =
    'letter_management-letter_management-delete-content';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _translateService: TranslateService,
    private _LetterService: LetterService,
    private _layerListService: LayerListService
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
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this._getListPagingLetterApplicant();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingLetterApplicant();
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
    this._getListPagingLetterApplicant();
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
            this._getListPagingLetterApplicant();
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

  private _getListPagingLetterApplicant() {
    this._LetterService
      .getListPagingLetterApplicant(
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
    this._LetterService.deleteLetterApplicant(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._getListPagingLetterApplicant();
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

//   filterObjFields() {
//     return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
//   }
  filterObjFields() {
    const desiredFields = ['Fullname', 'Address', 'Organization', 'Phonenumber', 'CitizenCardId'];

    return Basic.filterObjFields(this.objFields, desiredFields);
  }


  //#endregion
}
