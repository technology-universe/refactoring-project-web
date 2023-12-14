import { Component, OnInit, ViewChild } from '@angular/core';
import { CriteriaSelectionComponent } from '../criteria-selection/criteria-selection.component';
import { ObjTypesListComponent } from '../obj-types-list/obj-types-list.component';
import { MainService } from '@app/core/services/main/main.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PermissionService } from '../../shared/services/permission.service';
import { EFormService } from '@app/pages/major-handling/shared/services/e-form.service';
import {
  ObjClassV2Model,
  ObjFieldV2Model,
  ObjTypeV2Model,
} from '@app/shared/models/main.model';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { CriteriaConfigService } from '../../shared/services/criteria-config.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { CreateComponent } from '../obj-types-list/create/create.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  //#region Input

  @ViewChild(CreateComponent) private _createModal: CreateComponent;
  @ViewChild(ConfirmModalComponent) private _deleteModal: ConfirmModalComponent;
  // @ViewChild(CriteriaSelectionComponent) criteriaSelectionComponent;
  // @ViewChild(ObjTypesListComponent) objTypesListComponent;

  //#endregion

  //#region Constants

  private readonly _VALID_TYPES = ['list<objtype>', 'objtype'];

  //#endregion

  //#region Variable

  selectedObjClass: ObjClassV2Model;
  selectedObjField: ObjFieldV2Model;

  listObjClassPaging: ListPagingModel;
  listObjField: ObjFieldV2Model[];
  listObjType: ObjTypeV2Model[];

  // Pagination (ObjClass V2)
  objClassPagination = {
    pageIndex: 1,
    pageSize: 10,
    sortBy: 'seq',
    sortOrder: 'asc',
    searchKey: '',
  };

  // Pagination (ObjField V2)
  objFieldPagination = {
    pageIndex: 1,
    pageSize: 10,
    sortBy: 'seq',
    sortOrder: 'asc',
    searchKey: '',
  };

  // Pagination (ObjType V2)
  objTypePagination = {
    pageIndex: 1,
    pageSize: 10,
    sortBy: 'seq',
    sortOrder: 'asc',
    searchKey: '',
  };

  title: string;
  subTitle: string;
  modalType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _permissionService: PermissionService,
    private _eFormService: EFormService,
    private _criteriaConfigService: CriteriaConfigService
  ) {}

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this._getListPagingObjClassV2('');
  }

  //#endregion

  //#region Event

  //#region ObjClass

  handleSelectedObjClass($event) {
    const data = $event as ObjClassV2Model;
    this.selectedObjClass = data;
    this.selectedObjField = null;
    this.listObjType = [];

    if (!data.code) return;

    this._getListPagingObjFieldV2(data.code);
  }

  handleChangePageObjClass($event) {
    const pageIndex = $event as number;
    this.objClassPagination.pageIndex = pageIndex;

    this._getListPagingObjClassV2('');
  }

  handleSearchObjClass($event) {
    const searchKey = $event as string;
    this.objClassPagination.pageIndex = 1;
    this.objClassPagination.searchKey = searchKey;

    this._getListPagingObjClassV2('');
  }

  //#endregion

  //#region ObjField

  handleSelectedObjField($event) {
    const data = $event as ObjFieldV2Model;
    this.selectedObjField = data;

    if (!data.code) return;

    this._getListObjTypeByUrl(data);
  }

  handleChangePageObjField($event) {
    const pageIndex = $event as number;
    this.objFieldPagination.pageIndex = pageIndex;

    this._getListPagingObjFieldV2(this.selectedObjClass.code);
  }

  handleSearchObjField($event) {
    const searchKey = $event as string;
    this.objFieldPagination.pageIndex = 1;
    this.objFieldPagination.searchKey = searchKey;

    this._getListPagingObjFieldV2(this.selectedObjClass.code);
  }

  //#endregion

  //#region ObjType

  handleSubmitDeleteObjType($event) {
    const id = $event as string;
    if (!id) return;

    this._deleteObjTypeV2(id);
  }

  handleSubmitObjType($event) {
    const data = $event as ObjTypeV2Model;
    if (!data) return;

    if (!data.id) {
      delete data.id;
      this._createObjTypeV2(data);
    } else {
      this._updateObjTypeV2(data);
    }
  }

  handleCreateObjType() {
    if (!this.selectedObjField) {
      const message = this._translateService.instant(
        'obj-field-management_title-create_null'
      );
      this._toastrService.warning(message);
      return;
    }

    if (
      !this._VALID_TYPES.includes(this.selectedObjField.dataType?.toLowerCase())
    ) {
      const message = this._translateService.instant(
        'obj-field-management_title-create_invalid_data_type'
      );
      this._toastrService.warning(message);
      return;
    }

    const data = {
      objClass:
        this.selectedObjField.objClassCode + '_' + this.selectedObjField.code,
    } as ObjTypeV2Model;
    this._createModal.open('create', data);
  }

  handleUpdateObjType($event) {
    if (
      !this._VALID_TYPES.includes(this.selectedObjField.dataType?.toLowerCase())
    ) {
      const message = this._translateService.instant(
        'obj-field-management_title-update_invalid_data_type'
      );
      this._toastrService.warning(message);
      return;
    }

    const data = $event as ObjTypeV2Model;
    if (!data) return;

    this._createModal.open('update', data);
  }

  handleDeleteObjType($event) {
    if (
      !this._VALID_TYPES.includes(this.selectedObjField.dataType?.toLowerCase())
    ) {
      const message = this._translateService.instant(
        'obj-field-management_title-delete_invalid_data_type'
      );
      this._toastrService.warning(message);
      return;
    }

    this.title = 'obj-type-management_delete_title';
    this.subTitle = 'obj-type-management_delete_subtitle';
    this.modalType = 'delete';

    const id = $event as string;
    if (!id) return;

    this._deleteModal.open(id);
  }

  //#endregion

  //#endregion

  //#region Data

  //#region ObjClass (Lớp đối tượng)

  private _getListPagingObjClassV2(groupId: string) {
    const sortBy = this.objClassPagination.sortBy;
    const sortOrder = this.objClassPagination.sortOrder;
    const pageIndex = this.objClassPagination.pageIndex.toString();
    const pageSize = this.objClassPagination.pageSize.toString();
    const searchKey = this.objClassPagination.searchKey;

    this._mainService
      .getListPagingObjClassV2(
        groupId,
        sortBy,
        sortOrder,
        pageIndex,
        pageSize,
        searchKey
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjClassPaging = result.data as ListPagingModel;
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

  //#region ObjField (Thuộc tính lớp đối tượng)

  private _getListPagingObjFieldV2(code: string) {
    const sortBy = this.objFieldPagination.sortBy;
    const sortOrder = this.objFieldPagination.sortOrder;
    const pageIndex = this.objFieldPagination.pageIndex.toString();
    const pageSize = this.objFieldPagination.pageSize.toString();
    const searchKey = this.objFieldPagination.searchKey;

    this._mainService
      .getListPagingObjFieldV2ByCode(
        sortBy,
        sortOrder,
        searchKey,
        pageIndex,
        pageSize,
        code
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjField = result.data as ObjFieldV2Model[];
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

  //#region ObjType (Tiêu chí thuộc tính)

  private _getListObjTypeByUrl(data: ObjFieldV2Model) {
    const sortBy = this.objTypePagination.sortBy;
    const sortOrder = this.objTypePagination.sortOrder;
    // const pageIndex = this.objTypePagination.pageIndex.toString();
    // const pageSize = this.objTypePagination.pageSize.toString();
    const searchKey = this.objTypePagination.searchKey;

    this._criteriaConfigService
      .getListObjTypeByUrl(
        data.apiURL,
        searchKey,
        sortOrder,
        sortBy,
        data.objClassCode,
        data.objClassSubCode
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjType = result.data as ObjTypeV2Model[];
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

  private _createObjTypeV2(data: ObjTypeV2Model) {
    this._createModal.close();
    if (!data) return;

    this._mainService.createObjTypeV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('obj-type-management_create_success')
          );
          this._getListObjTypeByUrl(this.selectedObjField);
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

  private _updateObjTypeV2(data: ObjTypeV2Model) {
    this._createModal.close();
    if (!data) return;

    this._mainService.updateObjTypeV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('obj-type-management_update_success')
          );
          this._getListObjTypeByUrl(this.selectedObjField);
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

  private _deleteObjTypeV2(id: string) {
    this._deleteModal.close();
    if (!id) return;

    this._mainService.deleteObjTypeV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('obj-type-management_delete_success')
          );
          this._getListObjTypeByUrl(this.selectedObjField);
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

  //#endregion
}
