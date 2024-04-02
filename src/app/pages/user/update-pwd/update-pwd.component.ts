import { Component, OnInit } from '@angular/core';
import { UserService } from '../shared/services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Validator, MustMatch } from '@core/lib/validator';
import { ApiReturnModel } from '@shared/models/global.model';
import { ChangePassUserModel } from '../shared/models/user.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { environment } from '@env/environment';

@Component({
  selector: 'app-update-pwd',
  templateUrl: './update-pwd.component.html',
  styleUrls: ['./update-pwd.component.scss']
})

export class UpdatePwdComponent implements OnInit {
  //show/hide pass
  isShowOldPassword: boolean = false;
  isShowNewPassword: boolean = false;
  isShowConfirmPassword: boolean = false;
  //form
  actionFormGroup: FormGroup;

  constructor(public authService:AuthService, public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, private formBuilder: FormBuilder) { }

  ngOnInit(): void {
    this.actionFormGroup = this.formBuilder.group({
      oldPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validator.Password]],
      confirmPassword: ['', [Validators.required]],
    },{
      validator: MustMatch('newPassword', 'confirmPassword')
    });
  }
  
  get f() { return this.actionFormGroup.controls; }

  back(){
    this.routerService.navigate(['/user'], {});
  }

  submit(){
    const form = this.actionFormGroup.value;
    let data = {
      password: this.authService.encryptedPassword(form.oldPassword),
      newPassword: this.authService.encryptedPassword(form.newPassword)
    } as ChangePassUserModel;
    this.changePass(data);
  }

  changePass(data: ChangePassUserModel) {
    this.userService.changePassUser(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("user-change-pass-success"));
        this.submitLogout();
        // this.routerService.navigate(['/user'], {})
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  submitLogout() {
    //clear old cookie
    this.authService.logout().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.warning('Hệ thống tự động đăng xuất sau 3 giây');
          const idTokenSSO = CacheAll.getCookie(CacheConst.USER_TOKEN_SSO_ID);
          const logoutSSOUrl = environment?.LOGOUT_SSO_URL;
          CacheAll.deleteCookie(CacheConst.USER_TOKEN);
          CacheAll.deleteCookie(CacheConst.USER_TOKEN_SSO);
          CacheAll.deleteCookie(CacheConst.USER_TOKEN_SSO_ID);
          CacheAll.deleteCookie(CacheConst.USER_ID);
          CacheAll.deleteCookie(CacheConst.USER_IMAGE);
          CacheAll.deleteCookie(CacheConst.USER_DETAIL);
          CacheAll.deleteCookie(CacheConst.USER_SESSION);
          CacheAll.deleteCookie(CacheConst.IS_FIRST);
          CacheAll.deleteCookie(CacheConst.IS_AGREE);
          CacheAll.deleteCookie(CacheConst.IS_AGREE_NEW);
          setTimeout(() => {
            if (idTokenSSO && logoutSSOUrl) {
              const decodeLogoutSSOUrl = decodeURIComponent(logoutSSOUrl);
              const validLogoutSSOUrl = decodeLogoutSSOUrl
                ?.replace('{domainUrl}', window?.location?.origin ?? '')
                ?.replace('{id_token_hint}', idTokenSSO ?? '');
              window.location.href = validLogoutSSOUrl;
              return;
            }
            this.routerService.navigate(["auth"], { queryParams: {} });
          }, 3000);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
    // CacheAll.deleteCookie(CacheConst.USER_TOKEN);
    // CacheAll.deleteCookie(CacheConst.USER_ID);
    // CacheAll.deleteCookie(CacheConst.USER_IMAGE);
    // CacheAll.deleteCookie(CacheConst.USER_DETAIL);
    // CacheAll.deleteCookie(CacheConst.USER_SESSION);
    // this.routerService.navigate(["auth"], { queryParams: {} });
  }

  toggleOldPassword(){
    this.isShowOldPassword = !this.isShowOldPassword;
  }

  toggleNewPassword(){
    this.isShowNewPassword = !this.isShowNewPassword;
  }

  toggleConfirmPassword(){
    this.isShowConfirmPassword = !this.isShowConfirmPassword;
  }
}
