import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LoginModel, LoginSuccessDataModel } from '@shared/models/auth.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';
import { Basic } from '@core/lib/basic';
import { TTL, CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@core/lib/encode';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { MainService } from '@app/core/services/main/main.service';
import { environment } from '@env/environment';
import { TermsUserLogsService } from '@app/core/services/terms-privacy-policy/terms-user-logs.service';
import { RoleType } from '@app/shared/enums/role-type.enum';
import { BasicService } from '@app/core/services/basic/basic.service';
import { GlobalVariables } from '@app/core/constant/global-variables';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  readonly INFORMATION = GlobalVariables.information;

  //form login
  loginForm: LoginModel;
  loginFormGroup: FormGroup;
  loginData: LoginModel;
  token: string;
  deviceId: string;
  ssoUrl: string;
  ssoCode: string;
  ssoSessionState: string;

  redirectUrl: string = '';
  isShowLoading: boolean = false;

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _routerService: Router,
    private _translateService: TranslateService,
    private _activatedRoute: ActivatedRoute,
    private _modalService: NgbModal,
    private _termsUserLog: TermsUserLogsService,
    private _basicService: BasicService
  ) {}

  ngOnInit() {
    const loginSSOUrl = decodeURIComponent(environment?.LOGIN_SSO_URL);
    this.ssoUrl = loginSSOUrl?.replace('{domainUrl}', window?.location?.origin ?? '');
    this.loginForm = new LoginModel();
    this.loginFormGroup = new FormGroup({
      Username: new FormControl('', [Validators.required]),
      Password: new FormControl('', [Validators.required]),
    });
    this.checkDeviceId();
    this.checkLoginUser();
    this.closeAllModals();
    this.renderBtnAppDownload();
    this._activatedRoute.queryParams.subscribe((params) => {
      this.ssoCode = params?.code;
      this.ssoSessionState = params?.session_state;
      this.loginSSO(this.ssoCode);
    });
  }

  renderBtnAppDownload() {
    const { androidURL, iosURL } = this._authService.getAppDownloadURL();
    if (!androidURL && !iosURL) return;
    const prefixURL = 'itms-services://' + '?action=download-manifest&url=';
    const androidAppDownloadHTML = androidURL
      ? `
      <a class="download" data-role="button" data-icon="arrow-d" data-mini="true" href="${androidURL}">
        <img class="download-image" src="assets/images/icons/app-android.png">
      </a>`
      : '';

    const iOSAppDownloadHTML = iosURL
      ? `<a class="download" data-role="button" data-icon="arrow-d" data-mini="true" href="${
          prefixURL + iosURL
        }">
        <img class="download-image" src="assets/images/icons/app-ios.png">
      </a>`
      : '';
    document.getElementById('AppMoblieDownload').innerHTML =
      androidAppDownloadHTML + iOSAppDownloadHTML;
  }

  get Username() {
    return this.loginFormGroup.get('Username');
  }

  get Password() {
    return this.loginFormGroup.get('Password');
  }

  checkDeviceId() {
    this.deviceId = CacheAll.getCookie(CacheConst.DEVICE_ID);
    if (!this.deviceId) {
      const uuid = Basic.uuidGenerator();
      this.deviceId = 'WEB-'.concat(uuid);
      CacheAll.setCookie(CacheConst.DEVICE_ID, this.deviceId, TTL.DEVICEID);
    } else {
      if (!this.deviceId.startsWith('WEB-')) {
        this.deviceId = 'WEB-'.concat(this.deviceId);
        CacheAll.setCookie(CacheConst.DEVICE_ID, this.deviceId, TTL.DEVICEID);
      }
    }
  }

  loginSSO(ssoCode) {
    if (!ssoCode) return;
    const data = {
      code: ssoCode,
    };
    this._authService.loginSSO(data).subscribe(
      async (rs) => {
        this.isShowLoading = false;
        const result = rs as ApiReturnModel;
        // redirect to user if deviceid
        if (result.code === 0 && result.data) {
          //check return URL
          if (!this.checkValidRedirectUrl(this.redirectUrl))
            this.redirectUrl = SystemRoutingEnum.HOME;
          const data = result.data as LoginSuccessDataModel;
          const userId = data.user?.id;
          const isFirst = data.user?.isFirst;
          const loginSession = new Date().getTime();

          CacheAll.setCookie(CacheConst.USER_ID, userId, 0);
          CacheAll.setCookie(CacheConst.USER_IMAGE, data.user?.avatarUrl, 0);
          CacheAll.setCookie(CacheConst.USER_SESSION, loginSession + '', 0);
          CacheAll.setCookie(CacheConst.USER_TOKEN, data.accessToken, 0);
          CacheAll.setCookie(
            CacheConst.USER_DETAIL,
            Base64.encode(JSON.stringify(data.user)),
            0
          );
          CacheAll.setCookie(CacheConst.IS_FIRST, JSON.stringify(isFirst), 0);

          if (data.tokenSSO?.access_token)
            CacheAll.setCookie(
              CacheConst.USER_TOKEN_SSO,
              data.tokenSSO?.access_token,
              0
            );

          if (data.tokenSSO?.access_token)
            CacheAll.setCookie(
              CacheConst.USER_TOKEN_SSO_ID,
              data.tokenSSO?.id_token,
              0
            );
          //notify and redirect
          this._toastrService.success(
            this._translateService.instant('auth_login-success')
          );
          if (data?.user?.role?.code === RoleType.Enterprise) {
            this.redirectUrl = SystemRoutingEnum.ENT_ROLE_HOME;
          }

          const isPOCEnvironment = this._basicService.isPOCEnvironment();
          if (!isPOCEnvironment) await this._checkExistTerms(userId);

          this.getListMenu();
        }
        // redirect to OTP if !deviceid
        else if (result.code === 0 && !result.data) {
          this._routerService.navigate(['auth/verify-account'], {});
        } else if (!result.data) {
          this._toastrService.error(result.message);
        } else {
          this._toastrService.error(
            this._translateService.instant('auth_incorrect-user-pass')
          );
        }
      },
      (error) => {
        this.isShowLoading = false;
        this._toastrService.error(error.message);
      }
    );
  }

  //login
  submitLogin() {
    const form = this.loginFormGroup.value;
    this.loginData = {
      username: null,
      phone: null,
      email: null,
      password: this._authService.encryptedPassword(form.Password),
      //"password": form.Password,
      deviceId: this.deviceId,
      otpCode: null,
    };
    let loginType = this._authService.checkLoginType(form.Username);
    switch (loginType) {
      case 'mail':
        this.loginData.email = form.Username as string;
        this.loginData.email = this.loginData.email.toLowerCase();
        break;
      case 'phone':
        this.loginData.phone = form.Username;
        break;
      default:
        this.loginData.username = form.Username as string;
        this.loginData.username = this.loginData.username.toLowerCase();
        break;
    }
    this.isShowLoading = true;
    this._authService.login(this.loginData).subscribe(
      async (rs) => {
        this.isShowLoading = false;
        const result = rs as ApiReturnModel;
        // redirect to user if deviceid
        if (result.code === 0 && result.data) {
          //check return URL
          if (!this.checkValidRedirectUrl(this.redirectUrl))
            this.redirectUrl = SystemRoutingEnum.HOME;
          const data = result.data as LoginSuccessDataModel;
          const userId = data.user?.id;
          const isFirst = data.user?.isFirst;
          const loginSession = new Date().getTime();

          CacheAll.setCookie(CacheConst.USER_ID, userId, 0);
          CacheAll.setCookie(CacheConst.USER_IMAGE, data.user?.avatarUrl, 0);
          CacheAll.setCookie(CacheConst.USER_SESSION, loginSession + '', 0);
          CacheAll.setCookie(CacheConst.USER_TOKEN, data.accessToken, 0);
          CacheAll.setCookie(
            CacheConst.USER_DETAIL,
            Base64.encode(JSON.stringify(data.user)),
            0
          );
          CacheAll.setCookie(CacheConst.IS_FIRST, JSON.stringify(isFirst), 0);
          //notify and redirect
          this._toastrService.success(
            this._translateService.instant('auth_login-success')
          );
          if (data?.user?.role?.code === RoleType.Enterprise) {
            this.redirectUrl = SystemRoutingEnum.ENT_ROLE_HOME;
          }

          const isPOCEnvironment = this._basicService.isPOCEnvironment();
          if (!isPOCEnvironment) await this._checkExistTerms(userId);

          this.getListMenu();
        }
        // redirect to OTP if !deviceid
        else if (result.code === 0 && !result.data) {
          this._routerService.navigate(['auth/verify-account'], {});
        } else if (!result.data) {
          this._toastrService.error(result.message);
        } else {
          this._toastrService.error(
            this._translateService.instant('auth_incorrect-user-pass')
          );
        }
      },
      (error) => {
        this.isShowLoading = false;
        this._toastrService.error(error.message);
      }
    );
  }

  getListMenu() {
    this._mainService.getListMenuByToken().subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._routerService.navigate([this.redirectUrl], {});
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

  checkValidRedirectUrl(url: string): boolean {
    if (!url || url === '/' || url.includes('auth')) return false;
    else return true;
  }

  checkLoginUser() {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    if (this.token) {
      const role = this._authService.getCurrentRole();
      const redirectTo =
        role === RoleType.Enterprise
          ? SystemRoutingEnum.ENT_ROLE_HOME
          : SystemRoutingEnum.HOME;
      this._routerService.navigate([redirectTo], {});
    }
  }

  closeAllModals() {
    this._modalService.dismissAll();
  }

  private async _checkExistTerms(userId) {
    const rs = await this._termsUserLog.checkExist(userId).toPromise();
    const result = rs as ApiReturnModel;
    const isExist = result.data;
    CacheAll.setCookie(CacheConst.IS_AGREE, isExist, 0);
    if (isExist) await this._checkExistNewTerms(userId);
    return result;
  }

  private async _checkExistNewTerms(userId) {
    const rs = await this._termsUserLog.checkExistNew(userId).toPromise();
    const result = rs as ApiReturnModel;
    const isExist = result.data;
    CacheAll.setCookie(CacheConst.IS_AGREE_NEW, isExist, 0);
    return result;
  }
}
