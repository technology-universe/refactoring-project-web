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
import { CacheConst } from '@app/core/constant/AnyConstant';
import { environment } from '@env/environment';
import { BasicService } from '@app/core/services/basic/basic.service';
import { UserDataModel } from '@app/shared/models/auth.model';
import { Base64 } from '@app/core/lib/encode';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-update-pwd',
  templateUrl: './update-pwd.component.html',
  styleUrls: ['./update-pwd.component.scss'],
})
export class UpdatePwdComponent implements OnInit {
  //show/hide pass
  isShowOldPassword: boolean = false;
  isShowNewPassword: boolean = false;
  isShowConfirmPassword: boolean = false;
  //form
  actionFormGroup: FormGroup;

  constructor(
    public authService: AuthService,
    public userService: UserService,
    public toast: ToastrService,
    public translate: TranslateService,
    private _cookieService: CookieService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.actionFormGroup = this.formBuilder.group(
      {
        oldPassword: ['', [Validators.required]],
        newPassword: ['', [Validators.required, Validator.Password]],
        confirmPassword: ['', [Validators.required]],
      },
      {
        validator: MustMatch('newPassword', 'confirmPassword'),
      }
    );
  }

  get f() {
    return this.actionFormGroup.controls;
  }

  back() {
    this.routerService.navigate(['/user'], {});
  }

  submit() {
    const form = this.actionFormGroup.value;

    if (this.isWeakPassword(form)) {
      this.toast.error(
        'Mật khẩu không hợp lệ. Mật khẩu không được chứa thông tin trùng với dữ liệu của các trường dữ liệu khác hoặc có chứa dãy số đi liền nhau'
      );
      return;
    }

    let data = {
      password: this.authService.encryptedPassword(form.oldPassword),
      newPassword: this.authService.encryptedPassword(form.newPassword),
    } as ChangePassUserModel;
    this.changePass(data);
  }

  changePass(data: ChangePassUserModel) {
    this.userService.changePassUser(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('user-change-pass-success')
          );
          this.submitLogout();
          // this.routerService.navigate(['/user'], {})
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

  submitLogout() {
    //clear old cookie
    this.authService.logout().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.warning('Hệ thống tự động đăng xuất sau 3 giây');
          const idTokenSSO = this._cookieService.get(CacheConst.USER_TOKEN_SSO_ID);
          const logoutSSOUrl = environment?.LOGOUT_SSO_URL;
          this._cookieService.delete(CacheConst.USER_TOKEN);
          this._cookieService.delete(CacheConst.USER_TOKEN_SSO);
          this._cookieService.delete(CacheConst.USER_TOKEN_SSO_ID);
          this._cookieService.delete(CacheConst.USER_ID);
          this._cookieService.delete(CacheConst.DOMAIN_ID);
          this._cookieService.delete(CacheConst.DOMAIN_NAME);
          this._cookieService.delete(CacheConst.PROVINCE_ID);
          this._cookieService.delete(CacheConst.USER_AREA);
          this._cookieService.delete(CacheConst.BOUNDARY_PARAMS);
          this._cookieService.delete(CacheConst.USER_IMAGE);
          this._cookieService.delete(CacheConst.USER_DETAIL);
          this._cookieService.delete(CacheConst.USER_SESSION);
          this._cookieService.delete(CacheConst.IS_FIRST);
          this._cookieService.delete(CacheConst.IS_AGREE);
          this._cookieService.delete(CacheConst.IS_AGREE_NEW);
          setTimeout(() => {
            if (idTokenSSO && logoutSSOUrl) {
              const decodeLogoutSSOUrl = decodeURIComponent(logoutSSOUrl);
              const validLogoutSSOUrl = decodeLogoutSSOUrl
                ?.replace('{domainUrl}', window?.location?.origin ?? '')
                ?.replace('{id_token_hint}', idTokenSSO ?? '');
              window.location.href = validLogoutSSOUrl;
              return;
            }
            this.routerService.navigate(['auth'], { queryParams: {} });
          }, 3000);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
    // this._cookieService.delete(CacheConst.USER_TOKEN);
    // this._cookieService.delete(CacheConst.USER_ID);
    // this._cookieService.delete(CacheConst.USER_IMAGE);
    // this._cookieService.delete(CacheConst.USER_DETAIL);
    // this._cookieService.delete(CacheConst.USER_SESSION);
    // this.routerService.navigate(["auth"], { queryParams: {} });
  }

  toggleOldPassword() {
    this.isShowOldPassword = !this.isShowOldPassword;
  }

  toggleNewPassword() {
    this.isShowNewPassword = !this.isShowNewPassword;
  }

  toggleConfirmPassword() {
    this.isShowConfirmPassword = !this.isShowConfirmPassword;
  }

  isWeakPassword(value: any) {
    const userDetailString = this._cookieService.get(CacheConst.USER_DETAIL);
    const userDetail = JSON.parse(
      Base64.decode(userDetailString)
    ) as UserDataModel;

    const password = value.newPassword?.toLowerCase();
    const username = userDetail.username?.toLowerCase();
    const firstName = userDetail.firstName?.toLowerCase();
    const lastName = userDetail.lastName?.toLowerCase();
    const email = userDetail.email?.toLowerCase();
    const phone = userDetail.phone?.toLowerCase();
    const birthday = userDetail.birthday?.toLowerCase();
    const birthdayArray =
      birthday?.indexOf('-') > -1 ? birthday?.split('-') : [];

    if (password) {
      const isInvalidPassword = [
        '012',
        '123',
        '234',
        '345',
        '456',
        '567',
        '678',
        '789',
        '987',
        '876',
        '765',
        '654',
        '543',
        '432',
        '321',
        '210',
      ].some((num) => password.includes(num));
      if (isInvalidPassword) {
        this.actionFormGroup.controls.newPassword.setErrors({
          weakPassword: true,
        });
        return true;
      }

      const weakPassword =
        (username &&
          username.length > 2 &&
          (password.includes(username) || username.includes(password))) ||
        (firstName &&
          firstName.length > 2 &&
          (password.includes(firstName) || firstName.includes(password))) ||
        (lastName &&
          lastName.length > 2 &&
          (password.includes(lastName) || lastName.includes(password))) ||
        (email &&
          email.length > 2 &&
          (password.includes(email) || email.includes(password))) ||
        (phone &&
          phone.length > 2 &&
          (password.includes(phone) || phone.includes(password))) ||
        (birthday &&
          birthday.length > 2 &&
          (password.includes(birthday) || email.includes(password)));
      if (weakPassword) {
        this.actionFormGroup.controls.newPassword.setErrors({
          weakPassword: weakPassword,
        });
        return true;
      }

      if (birthdayArray?.length) {
        const weakPassword =
          password.includes(birthdayArray?.[0]) ||
          birthdayArray?.[0]?.includes(password) ||
          password.includes(birthdayArray?.[1] + birthdayArray?.[2]) ||
          (birthdayArray?.[1] + birthdayArray?.[2])?.includes(password) ||
          password.includes(birthdayArray?.[2] + birthdayArray?.[1]) ||
          (birthdayArray?.[2] + birthdayArray?.[1])?.includes(password);

        if (weakPassword) {
          this.actionFormGroup.controls.newPassword.setErrors({
            weakPassword: weakPassword,
          });
          return true;
        }
      }
    }
    return false;
  }
}
