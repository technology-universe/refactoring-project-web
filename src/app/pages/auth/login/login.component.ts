import { Component, OnInit, ViewChild } from '@angular/core';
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
import { environment } from '@env/environment';
import { RoleType } from '@app/shared/enums/role-type.enum';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { isHGI, isSTG } from '@app/core/lib/check-province-code';
import { PopupLicenseComponent } from './popup-license/popup-license.component';
import { ParamService } from '@app/core/services/system/param.service';
import { ParamModel } from '@app/shared/models/param.model';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  private readonly ERROR_MESSAGE_LOGIN_SSO = 'errorMessageLoginSSO';
  readonly INFORMATION = GlobalVariables.information;

  isSTG = isSTG;
  isHGI = isHGI;

  //form login
  loginForm: LoginModel;
  loginFormGroup: FormGroup;
  loginData: LoginModel;
  token: string;
  deviceId: string;
  ssoButtonTitle: string = decodeURIComponent(environment.LOGIN_BUTTON_TITLE);
  ssoUrl: string;
  ssoCode: string;
  ssoSessionState: string;
  data: any;
  host: string;
  parsedValue: any;
  isRemind: boolean = false;

  redirectUrl: string = '';
  isShowLoading: boolean = false;

  @ViewChild(PopupLicenseComponent)
  popupLicenseComponent!: PopupLicenseComponent;

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _routerService: Router,
    private _translateService: TranslateService,
    private _activatedRoute: ActivatedRoute,
    private _modalService: NgbModal,
    private _paramService: ParamService,
    private _cookieService: CookieService
  ) {
    _activatedRoute.queryParams.subscribe((params) => {
      if (params.sp && params.tenantDomain) {
        const errorMessageLoginSSO = sessionStorage.getItem(
          this.ERROR_MESSAGE_LOGIN_SSO
        );
        if (errorMessageLoginSSO) _toastrService.error(errorMessageLoginSSO);
        sessionStorage.removeItem(this.ERROR_MESSAGE_LOGIN_SSO);
      }
    });
  }

  ngOnInit() {
    const loginSSOUrl = decodeURIComponent(environment?.LOGIN_SSO_URL);
    this.ssoUrl = loginSSOUrl?.replace(
      '{domainUrl}',
      window?.location?.origin ?? ''
    );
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
    this.host = window.location.hostname;
    this.getSysParamNoAuth(this.host);
  }
  getSysParamNoAuth(code: string) {
    this._authService.getSysParamNoAuth(code).subscribe((rs: any) => {
      this.data = rs.data;
      if (this.data) {
        this.parsedValue = JSON.parse(this.data.value);
      } else {
        this.parsedValue = null;
      }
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
          // prefixURL + iosURL
          iosURL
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
    this.deviceId = this._cookieService.get(CacheConst.DEVICE_ID);
    if (!this.deviceId) {
      const uuid = Basic.uuidGenerator();
      this.deviceId = 'WEB-'.concat(uuid);
      this._cookieService.set(CacheConst.DEVICE_ID, this.deviceId, TTL.DEVICEID);
    } else {
      if (!this.deviceId.startsWith('WEB-')) {
        this.deviceId = 'WEB-'.concat(this.deviceId);
        this._cookieService.set(CacheConst.DEVICE_ID, this.deviceId, TTL.DEVICEID);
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
          const domainId = data.user?.domainId;
          const domainName = data.user?.domainName;
          const loginSession = new Date().getTime();

          this._cookieService.set(CacheConst.USER_ID, userId, 0);
          this._cookieService.set(CacheConst.USER_IMAGE, data.user?.avatarUrl, 0);
          this._cookieService.set(CacheConst.USER_SESSION, loginSession + '', 0);
          this._cookieService.set(CacheConst.USER_TOKEN, data.accessToken, 0);
          this._cookieService.set(
            CacheConst.USER_DETAIL,
            Base64.encode(JSON.stringify(data.user)),
            0
          );
          this._cookieService.set(CacheConst.IS_FIRST, JSON.stringify(isFirst), 0);
          this._cookieService.set(CacheConst.DOMAIN_ID, domainId, 0);
          this._cookieService.set(CacheConst.DOMAIN_NAME, domainName, 0);
          this._getParamByCondition(domainId);

          if (data.tokenSSO?.access_token)
            this._cookieService.set(
              CacheConst.USER_TOKEN_SSO,
              data.tokenSSO?.access_token,
              0
            );

          if (data.tokenSSO?.access_token)
            this._cookieService.set(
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
          this._routerService.navigate([this.redirectUrl], {});
        }
        // redirect to OTP if !deviceid
        else if (result.code === 0 && !result.data) {
          this._routerService.navigate(['auth/verify-account'], {});
        } else if (result.code === 4) {
          sessionStorage.setItem(this.ERROR_MESSAGE_LOGIN_SSO, result.message);
          const idTokenSSO = result.data?.tokenSSO?.id_token;
          const logoutSSOUrl = environment?.LOGOUT_SSO_URL;
          if (idTokenSSO && logoutSSOUrl) {
            const decodeLogoutSSOUrl = decodeURIComponent(logoutSSOUrl);
            const validLogoutSSOUrl = decodeLogoutSSOUrl
              ?.replace('{domainUrl}', window?.location?.origin ?? '')
              ?.replace('{id_token_hint}', idTokenSSO ?? '');
            window.location.href = validLogoutSSOUrl;
          }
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
          const domainId = data.user?.domainId;
          const domainName = data.user?.domainName;
          const userId = data.user?.id;
          const isFirst = data.user?.isFirst;
          const loginSession = new Date().getTime();
          this.isRemind = data.isRemind;

          this._cookieService.set(CacheConst.USER_ID, userId, 0);
          this._cookieService.set(CacheConst.DOMAIN_ID, domainId, 0);
          this._cookieService.set(CacheConst.DOMAIN_NAME, domainName, 0);
          this._cookieService.set(CacheConst.USER_IMAGE, data.user?.avatarUrl, 0);
          this._cookieService.set(CacheConst.USER_SESSION, loginSession + '', 0);
          this._cookieService.set(CacheConst.USER_TOKEN, data.accessToken, 0);
          this._cookieService.set(
            CacheConst.USER_DETAIL,
            Base64.encode(JSON.stringify(data.user)),
            0
          );
          this._cookieService.set(CacheConst.IS_FIRST, JSON.stringify(isFirst), 0);
          this._getParamByCondition(domainId);
          // Notify license
          if (this.isRemind) {
            this._toastrService.warning(
              `
                <div style="display: flex; align-items: center;">
                  <span style="font-size: 30px; margin-right: 10px;">⚠️</span>
                  <span><b>${this._translateService.instant(
                    result.message
                  )}</b></span>
                </div>
              `,
              '',
              {
                positionClass: 'toast-center-center',
                toastClass: 'ngx-toastr custom-toast-remind',
                enableHtml: true,
                timeOut: 0,
                closeButton: true,
                tapToDismiss: false,
                disableTimeOut: true,
              }
            );
          }
          //notify and redirect
          this._toastrService.success(
            this._translateService.instant('auth_login-success')
          );
          if (data?.user?.role?.code === RoleType.Enterprise) {
            this.redirectUrl = SystemRoutingEnum.ENT_ROLE_HOME;
          }
          this._routerService.navigate([this.redirectUrl], {});
        }
        // redirect to OTP if !deviceid
        else if (result.code === 0 && !result.data) {
          this._routerService.navigate(['auth/verify-account'], {});
        } else if (!result.data) {
          if (this.checkLicense(result.code))
            return this.popupLicenseComponent.show();
          else this._toastrService.error(result.message);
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

  private _getParamByCondition(domainId: string) {
    this._paramService
      .getByCondition({
        code: 'THAMSO_RANHGIOI',
        catParameterCode: 'THAMSO_RANHGIOI',
        domainId: domainId,
      })
      .subscribe((res: ApiReturnModel) => {
        if (res.code !== 0) return;
        const data = res.data as ParamModel;
        const value = JSON.parse(data.value);
        this._cookieService.set(CacheConst.PROVINCE_ID, value.provinceId, 0);
        this._cookieService.set(CacheConst.USER_AREA, data.value, 0);
        this._cookieService.set(CacheConst.BOUNDARY_PARAMS, data.value, 0);
      });
  }

  checkValidRedirectUrl(url: string): boolean {
    if (!url || url === '/' || url.includes('auth')) return false;
    else return true;
  }
  checkLicense(license: number): boolean {
    if (license !== 5) return false;
    else return true;
  }
  redirectToLogin() {
    this._routerService.navigate(['/login']);
  }
  checkLoginUser() {
    this.token = this._cookieService.get(CacheConst.USER_TOKEN);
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
}
