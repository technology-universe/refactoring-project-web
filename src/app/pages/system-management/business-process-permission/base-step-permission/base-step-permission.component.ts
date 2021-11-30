import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { UserDataModel } from '@shared/models/auth.model';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { UserBPPermissionModel, CreateUserBPPermissionModel } from '@shared/models/user-permission.model';
import { Constant } from '@core/constant/AnyConstant';
import { BPService } from '@app/pages/major-handling/shared/services/bp.service';
import { BaseStepModel } from '@app/pages/major-handling/shared/models/bp.model';
import { CreateComponent } from './create/create.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'base-step-permission',
  templateUrl: './base-step-permission.component.html',
  styleUrls: ['./base-step-permission.component.scss']
})
export class BaseStepPermissionComponent implements OnInit {
  selectedUser: UserDataModel = new UserDataModel;
  selectedUserBPPermission: UserBPPermissionModel[] = [];
  defaultRoles: string[] = Constant.DEFAULT_ROLES;

  listBaseStep: BaseStepModel[] = [];
  isSelectedUser: boolean = false;
  isShowLoading: boolean = false;

  @ViewChild(CreateComponent) _actionModal: CreateComponent;
  //delete modal
  @ViewChild('deleteModal') _deleteModal: ConfirmModalComponent;
  @ViewChild('quickConfigModal') _quickConfigModal: ConfirmModalComponent;
  title: string = "busi-proc-permission-delete-title";
  subTitle: string = "busi-proc-permission-delete-subtitle";
  modalType: string = "delete";

  constructor(private userPermissionService: UserPermissionService, private authService: AuthService, public activatedRoute: ActivatedRoute, public toast: ToastrService, 
    public translate: TranslateService, private bpService: BPService) { }

  ngOnInit(): void {
    this.getListBaseStep();
  }

  subscribeFromSelectionUser(user: UserDataModel) {
    this.isSelectedUser = true;
    this.selectedUser = user;
    this.loadData(this.selectedUser.id);
  }

  getListBaseStep(){
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listBaseStep = result.data as BaseStepModel[];
          this.listBaseStep = this.listBaseStep.filter(item => item['code'] != 'DOC_RECEIVE');
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  loadData(userId: string){
    this.isShowLoading = true;
    try {
      this.userPermissionService.getUserPBPermissionByUserId(userId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          this.selectedUserBPPermission = result.data as UserBPPermissionModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }

  openQuickConfigModal(){
    this.title = "busi-proc-permission-quick_config-title";
    this.subTitle = "busi-proc-permission-quick_config-subtitle";
    this.modalType = "insert";
    this._quickConfigModal.open("");
  }

  quickConfig(){
    for (let i = 0; i < this.listBaseStep.length; i++) {
      let data = {
        user: {
          id: this.selectedUser.id
        },
        baseStep: {
          id: this.listBaseStep[i].id
        }
      } as CreateUserBPPermissionModel;

      this.userPermissionService.createUserPBPermission(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code != 0) {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    
      if (i === (this.listBaseStep.length - 1)) {
        this._quickConfigModal.close();
        this.toast.success(this.translate.instant('busi-proc-permission-quick_config-success'));
        setTimeout(() => {
          this.loadData(this.selectedUser.id);
        }, 500);
      }
    }
  }

  openCreateModal(){
    this._actionModal.open({
      action: "create",
      data: new UserBPPermissionModel
    })
  }

  openEditModal(bpPerm: UserBPPermissionModel){
    this._actionModal.open({
      action: "update",
      data: bpPerm
    })
  }

  openDeleteModal(bpPerm: UserBPPermissionModel){
    this.title = "busi-proc-permission-delete-title";
    this.subTitle = "busi-proc-permission-delete-subtitle";
    this.modalType = "delete";
    this._deleteModal.open(bpPerm.id);
  }

  submit($event){
    let baseStepId = $event.data.baseStep;
    let action = $event.action;
    let id = $event.id;
    let data = {
      user: {
        id: this.selectedUser.id
      },
      baseStep: {
        id: baseStepId
      }
    } as CreateUserBPPermissionModel;
    if (action === "create") this.create(data);
    if (action === "update") this.edit(id, data);
  }

  create(data: CreateUserBPPermissionModel) {
    try {
      this.userPermissionService.createUserPBPermission(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("busi-proc-permission-create-success"));
          this._actionModal.close();
          this.loadData(this.selectedUser.id);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }


  edit(id: string, data: CreateUserBPPermissionModel) {
    try {
      this.userPermissionService.updateUserPBPermission(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("busi-proc-permission-update-success"));
          this._actionModal.close();
          this.loadData(this.selectedUser.id);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  delete($event) {
    let id = $event;
    try {
      this.userPermissionService.deleteUserPBPermission(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("busi-proc-permission-delete-success"));
          this._deleteModal.close();
          this.loadData(this.selectedUser.id);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}
