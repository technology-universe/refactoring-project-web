import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { MainService } from '@app/core/services/main/main.service';
import { GroupObjClassModel } from '@app/shared/models/main.model';
import { FuncModuleModel } from '../../shared/models/permission.model';
import { PermissionService } from '../../shared/services/permission.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) private _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Variable

  groupObjClass: GroupObjClassModel;
  groupObjClassId: string;
  
  listObjClassPaging: ListPagingModel;
  listFuncModule: FuncModuleModel[];

  objClassPagination = {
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
    private _authService: AuthService,
    private _routerService: Router,
    private _toastrService: ToastrService,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _mainService: MainService,
    private _permissionService: PermissionService,
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.groupObjClassId = params.id;
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this._getByIdGroupObjClassV2(this.groupObjClassId);
    this._getListPagingObjClassV2(this.groupObjClassId);
    this._OC_getListFuncModule();
  }

  //#endregion

  //#region Event

  handleOpenDeleteConfirmPopup() {
    this.title = 'group-obj-class-management_delete_title';
    this.subTitle =
      'group-obj-class-management_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(this.groupObjClassId);
  }

  handleSubmitDelete($event) {
    const id = $event as string;
    if (!id) return;

    this._deleteGroupObjClassV2(id);
  }

  handleGoToEditPage() {
    this._routerService.navigate(
      ['system-management/group-obj-class-management/update', this.groupObjClassId],
      { queryParams: {} }
    );
  }

  handleBack() {
    this._backToMain();
  }

  handleChangePageObjClass($event) {
    const pageIndex = $event as number;
    this.objClassPagination.pageIndex = pageIndex;

    this._getListPagingObjClassV2(this.groupObjClassId);
  }

  handleSearchObjClass($event) {
    const searchKey = $event as string;
    this.objClassPagination.pageIndex = 1;
    this.objClassPagination.searchKey = searchKey;

    this._getListPagingObjClassV2(this.groupObjClassId);
  }

  //#endregion

  //#region Method

  private _backToMain() {
    this._basicService.backToPreviousPage('system-management/group-obj-class-management');
  }

  //#endregion

  //#region Data

  private _getByIdGroupObjClassV2(id: string) {
    this._mainService.getByIdGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.groupObjClass = result.data as GroupObjClassModel;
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

  private _deleteGroupObjClassV2(id: string) {
    this._deleteModal.close();
    this._mainService.deleteGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._backToMain();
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

  private _getListPagingObjClassV2(groupId: string) {
    const sortBy = this.objClassPagination.sortBy;
    const sortOrder = this.objClassPagination.sortOrder;
    const pageIndex = this.objClassPagination.pageIndex.toString();
    const pageSize = this.objClassPagination.pageSize.toString();
    const searchKey = this.objClassPagination.searchKey;
    this._mainService.getListPagingObjClassV2(groupId, sortBy, sortOrder, pageIndex, pageSize, searchKey).subscribe(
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

  private _OC_getListFuncModule() {
    this._permissionService.OC_getListFuncModule().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModule = result.data;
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
}
