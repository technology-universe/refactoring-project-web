import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import {
  UserBPPermissionModel,
  CreateUserBPPermissionModel,
} from '@shared/models/user-permission.model';
import { Constant } from '@core/constant/AnyConstant';
import { BaseStepModel } from '@app/pages/major-handling/shared/models/bp.model';
import { ConfigModalComponent } from './config-modal/config-modal.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DepartmentModel } from '@app/shared/models/layerlist.model';
import { DepartmentService } from '@app/pages/category/shared/services/department.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';

@Component({
  selector: 'config-user',
  templateUrl: './config-user.component.html',
  styleUrls: ['./config-user.component.scss'],
})
export class ConfigUserComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfigModalComponent) _actionModal: ConfigModalComponent;

  @ViewChild('deleteModal') _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  userId: string;
  selectedBaseStepId: string;
  selectedUserBPPermission: UserBPPermissionModel[] = [];
  totalUserBPPermissions: number = 0;

  listDepartment: DepartmentModel[] = [];
  selectedDepartment: DepartmentModel = {
    id: '',
    code: '',
    name: 'Tất cả',
    parentId: '',
    show: '1',
  };

  defaultRoles: string[] = Constant.DEFAULT_ROLES;
  listBaseStep: BaseStepModel[] = [];
  title: string = 'complaint_management-config_proc_step_user-delete-title';
  subTitle: string =
    'complaint_management-config_proc_step_user-delete-subtitle';
  modalType: string = 'delete';

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  //#endregion

  //#region Constructor

  constructor(
    private _complaintService: ComplaintService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _departmentService: DepartmentService,
    private _basicService: BasicService
  ) {
    _activatedRoute.params.subscribe((param) => {
      this.selectedBaseStepId = param.id;
      this._getListDepartment();
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleBack($event) {
    this._basicService.backToPreviousPage('config-proc-step');
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData();
  }

  handleOpenCreateModal($event) {
    this._actionModal.open(this.selectedBaseStepId);
  }

  handleOpenDeleteModal(bpPerm: UserBPPermissionModel) {
    this.title = 'busi-proc-permission-delete-title';
    this.subTitle = 'busi-proc-permission-delete-subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(bpPerm.id);
  }

  handleSubmit($event) {
    let users = $event as UsersModel[];
    for (let i = 0; i < users.length; i++) {
      let data = {
        user: {
          id: users[i].id,
        },
        baseStep: {
          id: this.selectedBaseStepId,
        },
      } as CreateUserBPPermissionModel;
      if (i == users.length - 1) this._create(data, true);
      else this._create(data, false);
    }
  }

  handleChangeDepartment() {
    this._loadData();
  }

  handleDelete($event) {
    let id = $event;
    if (!id) return;
    this._delete(id);
  }

  //#endregion

  //#region Data

  private _getListDepartment() {
    this._departmentService.getList('').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDepartment = result.data as DepartmentModel[];
          this.listDepartment.unshift(this.selectedDepartment);
          this._loadData();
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

  private _loadData() {
    this._complaintService
      .getListPagingComplainPBBaseStepUser(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.searchKey,
        {
          baseStepId: this.selectedBaseStepId,
          departmentId: this.selectedDepartment.id,
        }
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.selectedUserBPPermission =
              data.content as UserBPPermissionModel[];
            this.totalUserBPPermissions = data.totalElements;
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

  private _create(data: CreateUserBPPermissionModel, isLastUser: boolean) {
    this._complaintService.createComplainPBBaseStepUser(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (isLastUser) {
            this._toastrService.success(result.message);
            this._actionModal.close();
          }
          this._loadData();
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

  private _delete(id) {
    this._complaintService.deleteComplainPBBaseStepUser(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._deleteModal.close();
          this._loadData();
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

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }

  //#endregion
}
