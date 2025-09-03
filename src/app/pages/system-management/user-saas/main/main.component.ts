import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { UpdateRoleModalComponent } from '../update-role-modal/update-role-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { UsersModel } from '../../shared/models/user.model';
import { CacheConst, Constant } from '@core/constant/AnyConstant';
import { AuthService } from '@app/core/services/auth/auth.service';
import { CacheAll } from '@app/core/lib/cache';
import { RestrictStatusType } from '@app/shared/enums/restrict-status-type.enum';
import { environment } from '@env/environment';
import { PermissionService } from '@app/pages/permissionv2/shared/services/permission.service';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  defaultRoles: string[] = Constant.DEFAULT_ROLES;
  listUsers: UsersModel[] = [];
  totalUsers: number = 0;
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  //confirm reset modal
  @ViewChild(UpdateRoleModalComponent) updateRoleModal;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  //confirm reset modal
  @ViewChild(ConfirmModalComponent) resetPassModal;
  //confirm active/deactive modal
  @ViewChild(ConfirmModalComponent) activeModal;
  @ViewChild(ConfirmModalComponent) deactiveModal;
  title: string;
  subTitle: string;
  modalType: string;
  environment = environment;

  isPOCEnvironment: boolean = false;
  totalRowOfTable: number = 0;
  domainId: string = '00000000-0000-0000-0000-000000000000';
  provinces: any[] = [];
  selectProvince: string = 'GR';

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    private toast: ToastrService,
    private translate: TranslateService,
    private basicService: BasicService,
    private permService: PermissionService,
    private _cookieService: CookieService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
      this.domainId = data.domainId
        ? data.domainId
        : '00000000-0000-0000-0000-000000000000';
    });
  }

  ngOnInit(): void {
    this.isPOCEnvironment = this.basicService.isPOCEnvironment();
    this.getListProvince();
    this.loadData();
  }

  changeUrl() {
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
      domainId: this.domainId,
    });
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData();
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData();
  }

  checkType(value) {
    return typeof value;
  }

  handleSelectGroup($event) {
    this.domainId = $event?.id;
  }

  handleSelectGroupPermission($event) {
    this.loadData();
  }

  getListProvince() {
    this.permService.getListProvince().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.provinces = result.data;

          this.provinces = [
            {
              id: '00000000-0000-0000-0000-000000000000',
              code: 'GR',
              name: 'Chung',
            },
            ...this.provinces,
          ];
          this.selectProvince = this.provinces.find(
            (p) => p.id === this.domainId
          );
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  loadData() {
    this.isShowLoading = true;
    this.userService
      .getListPagingUsersBySuperadmin(
        this.page,
        this.sort,
        this.sortBy,
        this.searchKey,
        this.domainId,
        false
      )
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.changeUrl();
            let data = result.data as ListPagingModel;
            this.totalUsers = data.totalElements;
            this.totalRowOfTable = data.totalElements;
            this.listUsers = data.content as UsersModel[];
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.isShowLoading = false;
          this.toast.error(error.message);
        }
      );
  }

  detail(id: string) {
    this.routerService.navigate(['system-management/user-saas/detail', id], {
      queryParams: { domainId: this.domainId },
    });
  }

  create() {
    this.routerService.navigate(['system-management/user-saas/create'], {
      queryParams: { domainId: this.domainId },
    });
  }

  edit(id: string) {
    this.routerService.navigate(['system-management/user-saas/update', id], {
      queryParams: { domainId: this.domainId },
    });
  }

  delete(id: string) {
    this.title = 'user-confirmdelete_title';
    this.subTitle = 'user-confirmdelete_subtitle';
    this.modalType = 'delete';
    let data = {
      type: 'delete',
      id: id,
    };
    this.deleteModal.open(data);
  }

  toogleActiveUser(bool: boolean, id: string, userName: string) {
    if (bool) {
      this.title = this.translate
        .instant('user-confirm_active_title')
        .replace('{userName}', userName);
      this.subTitle = this.translate
        .instant('user-confirm_active_subtitle')
        .replace('{userName}', userName);
      this.modalType = 'active';
      let data = {
        type: 'active',
        id: id,
      };
      this.activeModal.open(data);
    } else {
      this.title = this.translate
        .instant('user-confirm_deactive_title')
        .replace('{userName}', userName);
      this.subTitle = this.translate
        .instant('user-confirm_deactive_subtitle')
        .replace('{userName}', userName);
      this.modalType = 'deactive';
      let data = {
        type: 'deactive',
        id: id,
      };
      this.deactiveModal.open(data);
    }
  }

  submitActiveUser(bool: boolean, id: string) {
    this.userService.changeStatusUser(id, bool).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.loadData();
          if (bool)
            this.toast.success(this.translate.instant('user-unlock_success'));
          else this.toast.success(this.translate.instant('user-lock_success'));
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  resetPassword(id: string) {
    this.title = 'user-confirm_resetpass_title';
    this.subTitle = 'user-confirm_resetpass_subtitle';
    this.modalType = 'normal';
    let data = {
      type: 'reset-password',
      id: id,
    };
    this.resetPassModal.open(data);
  }

  openUpdateRoleModal(userId: string) {
    this.updateRoleModal.open(userId);
  }

  updateRole(data: any) {
    this.userService.updateUserRole(data.userId, data.role, this.domainId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.updateRoleModal.close();
          this.loadData();
          this.toast.success(
            this.translate.instant('user-update_role-success')
          );
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  submit($event) {
    if ($event.type === 'delete') {
      this.deleteModal.close();
      this._deleteUser($event.id);
    } else if ($event.type === 'reset-password') {
      this.resetPassModal.close();
      this._resetPassUser($event.id);
    } else if ($event.type === 'active') {
      this.activeModal.close();
      this.submitActiveUser(true, $event.id);
    } else if ($event.type === 'deactive') {
      this.deactiveModal.close();
      this.submitActiveUser(false, $event.id);
    }
  }

  handleChangeProvince($event: any) {
    this.domainId = $event.id;
    this.page = 1;
    this.totalUsers = 0;
    this.totalRowOfTable = 0;
    this.listUsers = [];
    this.loadData();
  }

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }

  //delete and reset pass
  _deleteUser(id: string) {
    this.userService.deleteUser(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('user-delete-success'));
          this.loadData();
          this.page = 1;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  _resetPassUser(id: string) {
    this.userService.resetPassUser(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('user-reset_password-success')
          );
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  isOwnerAccount(account) {
    const accountId = account.id;
    const userId = this._cookieService.get(CacheConst.USER_ID);
    const result = accountId === userId;
    return result;
  }

  isLockInformationUser(user: UsersModel): boolean {
    return (
      !this.isPOCEnvironment &&
      user?.restrictStatus?.code === RestrictStatusType.Limit
    );
  }
}
