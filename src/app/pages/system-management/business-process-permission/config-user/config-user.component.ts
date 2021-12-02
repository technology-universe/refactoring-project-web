import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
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
import { ConfigModalComponent } from './config-modal/config-modal.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';

@Component({
  selector: 'config-user',
  templateUrl: './config-user.component.html',
  styleUrls: ['./config-user.component.scss']
})
export class ConfigUserComponent implements OnInit {

  selectedBaseStep: BaseStepModel = new BaseStepModel;
  selectedUserBPPermission: UserBPPermissionModel[] = [];
  totalUserBPPermissions: number = 0;
  
  defaultRoles: string[] = Constant.DEFAULT_ROLES;
  listBaseStep: BaseStepModel[] = [];
  isSelectedBaseStep: boolean = false;
  isShowLoading: boolean = false;

  @ViewChild(ConfigModalComponent) _actionModal: ConfigModalComponent;
  //delete modal
  @ViewChild('deleteModal') _deleteModal: ConfirmModalComponent;
  title: string = "busi-proc-permission-delete-title";
  subTitle: string = "busi-proc-permission-delete-subtitle";
  modalType: string = "delete";

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  constructor(private userPermissionService: UserPermissionService, private authService: AuthService, public activatedRoute: ActivatedRoute, public toast: ToastrService, 
    public translate: TranslateService, private bpService: BPService) { }

  ngOnInit(): void {
  }

  subscribeFromSelectionBaseStep(bs: BaseStepModel) {
    this.isSelectedBaseStep = true;
    this.selectedBaseStep = bs;
    this.loadData("", this.selectedBaseStep.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  loadData(userId: string, baseStepId: string, page: number, sort: string, sortBy:string, searchKey: string){
    this.isShowLoading = true;
    try {
      this.userPermissionService.getListPagingUserPBPermission(userId, baseStepId, page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          this.selectedUserBPPermission = data.content as UserBPPermissionModel[];
          this.totalUserBPPermissions = data.totalElements;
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

  changePage($event) {
    this.page = $event as number;
    this.loadData("", this.selectedBaseStep.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData("", this.selectedBaseStep.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  
  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }

  openCreateModal(){
    this._actionModal.open(this.selectedBaseStep);
  }

  openDeleteModal(bpPerm: UserBPPermissionModel){
    this.title = "busi-proc-permission-delete-title";
    this.subTitle = "busi-proc-permission-delete-subtitle";
    this.modalType = "delete";
    this._deleteModal.open(bpPerm.id);
  }

  submit($event){
    let users = $event as UsersModel[];
    this.isShowLoading = true;
    for (let i = 0; i < users.length; i++ ) {
      let data = {
        user: {
          id: users[i].id
        },
        baseStep: {
          id: this.selectedBaseStep.id
        }
      } as CreateUserBPPermissionModel;
      if (i == (users.length - 1)) this.create(data, true);
      else this.create(data, false);
    }
  }

  create(data: CreateUserBPPermissionModel, isLastUser: boolean) {
    try {
      this.userPermissionService.createUserPBPermission(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (isLastUser) {
            this.toast.success(this.translate.instant("busi-proc-permission-create-success"));
            this._actionModal.close();
            this.isShowLoading = false;
          }
          this.loadData("", this.selectedBaseStep.id, this.page, this.sort, this.sortBy, this.searchKey);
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

  delete($event) {
    let id = $event;
    try {
      this.userPermissionService.deleteUserPBPermission(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("busi-proc-permission-delete-success"));
          this._deleteModal.close();
          this.loadData("", this.selectedBaseStep.id, this.page, this.sort, this.sortBy, this.searchKey);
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
