import { Component, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import { GroupPermissionModel, _PermissionModel, UserPermissionModel } from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { UsersModel } from '../../shared/models/user.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { UserDataModel } from '@app/shared/models/auth.model';
import { DetailUserComponent } from './detail-user/detail-user.component';
import { EntManagementService } from '../../shared/services/ent-management.service';
@Component({
  selector: 'user-permission',
  templateUrl: './user-permission.component.html',
  styleUrls: ['./user-permission.component.scss']
})
export class UserPermissionComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  sort: string = "desc";
  sortBy: string = "createdAt";
  page: number = 1;
  pageSize: number = 10;

  //search
  searchKey: string = "";

  //group permission
  groupPermissionId: string;
  selectedGroupPermission: GroupPermissionModel;

  //User permission
  userInPermGroup: UserPermissionModel[] = [];
  userChecked: UsersModel[] = [];
  allUsers: UsersModel[] = [];

  //sort
  ascInfo: boolean = false;
  ascCheck: boolean = false;

  //check users on group select
  isCheckAll: boolean = false;

  // Detail user
  @ViewChild(DetailUserComponent) detailUserModal;

  constructor(public authService: AuthService, private permService: PermissionService, public userService: UserService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService, private _entManagementService: EntManagementService) { }

  ngOnInit(): void {

  }

  onSelectedGroupPermission(groupPermission: GroupPermissionModel) {
    this.selectedGroupPermission = groupPermission;
    this.groupPermissionId = this.selectedGroupPermission.id;
    this.loadData(this.groupPermissionId, '');
    this.isCheckAll = false;
  }

  onDeleteGroupPermission(){
    this.selectedGroupPermission = null;
    this.groupPermissionId = "";
  }

  loadData(GP_id: string, searchKey: string){
    this.permService.UP_getListByGroupPermission(GP_id, '').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.userInPermGroup = result.data  as UserPermissionModel[];
        this.userInPermGroup = this.userInPermGroup.filter(item => item.user);
        if (this.selectedGroupPermission.code === 'ENTERPRISE') {
          this.getAllUserEnterprise(searchKey);
        } else {
          this.getAllUser(searchKey);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getAllUser(searchKey: string){
    this.userService.getListAllUsers(searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.allUsers = [];
        for (let user of result.data) {
          if (user.role.code != "ADMIN") this.allUsers.push(user);
        }
        if(this.allUsers.length == this.userInPermGroup.length){
          this.isCheckAll = true;
        }
        const ids = this.userInPermGroup.map(item => item.user.id);
        this.allUsers = Basic.sortArrayObjectByArray(this.allUsers, ids, 'id', 'desc');
        this.ascInfo = false;
        this.ascCheck = false;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getAllUserEnterprise(searchKey: string){
    this._entManagementService.getListEnterpriseUsers(searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.allUsers = result.data;
        if(this.allUsers.length == this.userInPermGroup.length){
          this.isCheckAll = true;
        }
        const ids = this.userInPermGroup.map(item => item.user.id);
        this.allUsers = Basic.sortArrayObjectByArray(this.allUsers, ids, 'id', 'desc');
        this.ascInfo = false;
        this.ascCheck = false;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  
  onSelect(user: UsersModel){
    this.detailUserModal.open(user);
  }

  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }

  checkUserPerm(user: UsersModel){
    return Basic.isArrayObjIncludesPropertyOfObject(this.userInPermGroup, user, 'user');
  }

  onChange(item: UsersModel, $event: boolean){
    if($event){
      this.create([item]);
    }else{
      this.delete([item.id]);
    }
  }

  onCheckAll($event: boolean){
    if($event){
      let usersChecked = this.userInPermGroup.map(item=>{
        return item.user
      })
      let data = Basic.diffArray(this.allUsers, usersChecked);
      this.create(data);
      
    }else{
      let userIds = this.userInPermGroup.map(item=>{
        return item.user.id;
      })
      this.delete(userIds);
    }
  }

  sortTable(column: string, mode: boolean){
    if(column == 'info'){
      this.allUsers = Basic.sort(this.allUsers,'lastName', mode ? 'asc' : 'desc');
      this.ascInfo = mode ? false : true;
      this.ascCheck = false;
    }else{
      const ids = this.userInPermGroup.map(item => item.user.id);
      this.allUsers = Basic.sortArrayObjectByArray(this.allUsers, ids, 'id', mode ? 'desc' : 'asc')
      this.ascCheck = mode ? false : true;
      this.ascInfo = false;
    }
  }

  onSearch($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.groupPermissionId, this.searchKey);
  }

  create(users: UsersModel[]){
      for (let user of users) {
        let data = {
          permissionGroup: this.selectedGroupPermission,
          user: user
        } 
        this.permService.UP_create(data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant('permission-user_perm_create_success'));
            this.loadData(this.groupPermissionId, this.searchKey)
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.message);
        })
      }
  }

  delete(ids:string[]){
    for (let userId of ids) {
      this.permService.UP_deleteUserFromGroupPermission(this.selectedGroupPermission.id, userId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-user_perm_delete_success'));
          this.loadData(this.groupPermissionId, this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
  }
}