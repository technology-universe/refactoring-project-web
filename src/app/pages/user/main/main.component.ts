import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../shared/services/user.service';
import { UserDataModel } from  '@shared/models/auth.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { CacheAll } from '@core/lib/cache';
import { CacheConst, Constant } from '@core/constant/AnyConstant';
import { ChangeAvatarModalComponent } from '@reused/change-avatar-modal/change-avatar-modal.component';
import { TTL } from '@app/core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { UpdateUserModel } from '../shared/models/user.model';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  defaultRoles = Constant.DEFAULT_ROLES;
  userDetail: UserDataModel = this.userService.userSample;
  imgUrl: string;
  @ViewChild(ChangeAvatarModalComponent) changeAvtModal;

  constructor(public authService: AuthService, public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public pubSubService:PubSubService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    try {
      this.userService.getUserDetail().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.userDetail = result.data;
          this.imgUrl = this.userDetail.avatarUrl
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

  changePassword(){
    this.routerService.navigate(['/user/change-password'], {});
  }

  updateInfor(){
    this.routerService.navigate(['/user/update-information'], {});
  }

  openChangeAvtModal(){
    this.changeAvtModal.open();
  }

  submitChangeAvt($event){
    if ($event) this.changeAvtUser($event);
  }

  changeAvtUser(avtUrl: string){
    this.userDetail.avatarUrl = avtUrl;
    let updateData = {
      avatarUrl: avtUrl,
      appliedFields: Constant.APPLIES_NULL_EDIT_USER_FIELDS,
      firstName: this.userDetail.firstName,
      lastName: this.userDetail.lastName,
      email: this.userDetail.email,
      phone: this.userDetail.phone,
      address: this.userDetail.address,
      birthday: this.userDetail.birthday,
      gender: this.userDetail.gender,
      secondPhone: this.userDetail.secondPhone
    } as UpdateUserModel;

    try {
      this.userService.updateUser(updateData).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("user-change_avatar-success"));
          this.changeAvtModal.close();
          //sync view with pub-sub service
          this.imgUrl = avtUrl;
          CacheAll.setCookie(CacheConst.USER_IMAGE, this.imgUrl, TTL.TOKEN);
          this.pubSubService.onChangeAvatar();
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

  formatDate(date: string){
    return Basic.formatDate(date);
  }
}
