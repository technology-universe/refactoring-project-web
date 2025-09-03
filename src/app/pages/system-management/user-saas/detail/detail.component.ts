import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../../shared/services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@shared/models/global.model';
import { UsersModel } from '../../shared/models/user.model';
import { CacheConst, Constant } from '@core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@core/services/basic/basic.service';
import { CacheAll } from '@app/core/lib/cache';
import { RestrictStatusType } from '@app/shared/enums/restrict-status-type.enum';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  defaultRoles = Constant.DEFAULT_ROLES;
  userId: string;
  domainId: string = '00000000-0000-0000-0000-000000000000';
  userDetail: UsersModel = this.userService.userSample;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  constructor(
    public authService: AuthService,
    public userService: UserService,
    public toast: ToastrService,
    public translate: TranslateService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    private _cookieService: CookieService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.userId = params.id;
    });
    this.activatedRoute.queryParams.subscribe((params) => {
      this.domainId = params.domainId;
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.userService.getUserDetail(this.userId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.userDetail = result.data;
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

  edit() {
    this.routerService.navigate(
      ['system-management/user-saas/update', this.userId],
      { queryParams: { domainId: this.domainId } }
    );
  }

  delete() {
    this.title = 'user-confirmdelete_title';
    this.subTitle = 'user-confirmdelete_subtitle';
    this.modalType = 'delete';
    this.deleteModal.open(this.userId);
  }

  back() {
    this.basicService.backToPreviousPage('system-management/user-saas');
  }

  submit($event) {
    this.deleteModal.close();
    this._deleteUser($event);
  }

  _deleteUser(id: string) {
    this.userService.deleteUser(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('user-delete-success'));
          this.routerService.navigate(['system-management/user-saas'], {
            queryParams: { domainId: this.domainId },
          });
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

  formatDate(date: string) {
    return Basic.formatDate(date);
  }

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }

  isOwnerAccount() {
    const userId = this._cookieService.get(CacheConst.USER_ID);
    const result = this.userId === userId;
    return result;
  }

  isLockInformationUser(user: UsersModel): boolean {
    return user?.restrictStatus?.code === RestrictStatusType.Limit;
  }
}
