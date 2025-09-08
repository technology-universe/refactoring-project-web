import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DetailUserComponent } from './detail-user/detail-user.component';
import {
  GroupPermissionModel,
  UserPermissionModel,
} from '../shared/models/permission.model';
import { UsersModel } from '../shared/models/user.model';
import { PermissionService } from '../shared/services/permission.service';
import { UserService } from '../shared/services/user.service';
import { EntManagementService } from '../shared/services/ent-management.service';
@Component({
  selector: 'user-permission',
  templateUrl: './user-permission.component.html',
  styleUrls: ['./user-permission.component.scss'],
})
export class UserPermissionComponent implements OnInit {
  //#region Input, Output

  @ViewChild(DetailUserComponent) detailUserModal;

  @Input() domainId: string = '00000000-0000-0000-0000-000000000000';
  @Input() selectedGroupPermission: GroupPermissionModel;
  @Input() set groupPermissionId(value: string) {
    this._groupPermissionId = value;
    this.isCheckAll = false;
    if (value) this._loadData(value, '');
  }
  get groupPermissionId(): string {
    return this._groupPermissionId;
  }

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //group permission
  private _groupPermissionId: string;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  sort: string = 'desc';
  sortBy: string = 'createdAt';
  page: number = 1;
  pageSize: number = 10;

  //search
  searchKey: string = '';

  //User permission
  userInPermGroup: UserPermissionModel[] = [];
  userChecked: UsersModel[] = [];
  allUsers: UsersModel[] = [];

  //sort
  ascInfo: boolean = false;
  ascCheck: boolean = false;

  //check users on group select
  isCheckAll: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _permissionService: PermissionService,
    private _userService: UserService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _entManagementService: EntManagementService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData(this.groupPermissionId, this.searchKey);
  }

  handleSelect(user: UsersModel) {
    this.detailUserModal.open(user);
  }

  handleChange(item: UsersModel, $event: boolean) {
    if ($event) {
      this._create([item]);
    } else {
      this._delete([item.id]);
    }
  }

  handleCheckAll($event: boolean) {
    if ($event) {
      let usersChecked = this.userInPermGroup.map((item) => {
        return item.user;
      });
      let data = Basic.diffArray(this.allUsers, usersChecked);
      this._create(data);
    } else {
      let userIds = this.userInPermGroup.map((item) => {
        return item.user.id;
      });
      this._delete(userIds);
    }
  }

  //#endregion

  //#region Data

  private _loadData(GP_id: string, searchKey: string) {
    this._permissionService.UP_getListByGroupPermission(GP_id, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.userInPermGroup = result.data as UserPermissionModel[];
          this.userInPermGroup = this.userInPermGroup.filter(
            (item) => item.user
          );
          if (this.selectedGroupPermission.code === 'ENTERPRISE') {
            this._getAllUserEnterprise(GP_id);
          } else {
            this._getAllUser(searchKey);
          }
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

  private _getAllUser(searchKey: string) {
    this._userService
      .getListAllUsersBySuperAdmin(
        this.domainId,
        searchKey,
        this.groupPermissionId
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.allUsers = [];
            for (let user of result.data) {
              if (user.role.code != 'ADMIN') this.allUsers.push(user);
            }
            if (this.allUsers.length == this.userInPermGroup.length) {
              this.isCheckAll = true;
            }
            const ids = this.userInPermGroup.map((item) => item.user.id);
            this.allUsers = Basic.sortArrayObjectByArray(
              this.allUsers,
              ids,
              'id',
              'desc'
            );
            this.ascInfo = false;
            this.ascCheck = false;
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

  private _getAllUserEnterprise(permissionGroupId: string) {
    this._entManagementService
      .getListEnterpriseUsersBySuperAdmin(this.domainId, permissionGroupId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.allUsers = result.data;
            if (this.allUsers.length == this.userInPermGroup.length) {
              this.isCheckAll = true;
            }
            const ids = this.userInPermGroup.map((item) => item.user.id);
            this.allUsers = Basic.sortArrayObjectByArray(
              this.allUsers,
              ids,
              'id',
              'desc'
            );
            this.ascInfo = false;
            this.ascCheck = false;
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

  private _create(users: UsersModel[]) {
    for (let user of users) {
      let data = {
        permissionGroup: this.selectedGroupPermission,
        user: user,
      };
      this._permissionService.UP_create(data).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant(
                'permission-user_perm_create_success'
              )
            );
            this._loadData(this.groupPermissionId, this.searchKey);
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
  }

  private _delete(ids: string[]) {
    for (let userId of ids) {
      this._permissionService
        .UP_deleteUserFromGroupPermission(
          this.selectedGroupPermission.id,
          userId
        )
        .subscribe(
          (rs) => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              this._toastrService.success(
                this._translateService.instant(
                  'permission-user_perm_delete_success'
                )
              );
              this._loadData(this.groupPermissionId, this.searchKey);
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
  }

  //#endregion

  //#region Method

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }

  checkUserPerm(user: UsersModel) {
    return Basic.isArrayObjIncludesPropertyOfObject(
      this.userInPermGroup,
      user,
      'user'
    );
  }

  sortTable(column: string, mode: boolean) {
    if (column == 'info') {
      this.allUsers = Basic.sort(
        this.allUsers,
        'lastName',
        mode ? 'asc' : 'desc'
      );
      this.ascInfo = mode;
      this.ascCheck = false;
    } else {
      const ids = this.userInPermGroup.map((item) => item.user.id);
      this.allUsers = Basic.sortArrayObjectByArray(
        this.allUsers,
        ids,
        'id',
        mode ? 'desc' : 'asc'
      );
      this.ascCheck = mode;
      this.ascInfo = false;
    }
  }

  //#endregion
}
