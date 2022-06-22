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

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  //form login
  loginForm: LoginModel;
  loginFormGroup: FormGroup;
  loginData: LoginModel;
  token: string;
  deviceId: string;

  redirectUrl: string = "";
  isShowLoading: boolean = false;

  constructor(public authService: AuthService, public toast: ToastrService, public routerService: Router, public translate: TranslateService, 
    public activatedRoute: ActivatedRoute, private modalService: NgbModal) { 
    this.activatedRoute.queryParams.subscribe(params => {
      this.redirectUrl = params.redirectUrl;
    });
  }

  ngOnInit() {
    this.loginForm = new LoginModel;
    this.loginFormGroup = new FormGroup({
      'Username': new FormControl('', [Validators.required]),
      'Password': new FormControl('', [Validators.required])
    });
    this.checkDeviceId();
    this.checkLoginUser();
    this.closeAllModals();
    this.renderBtnAppDownload();
  }

  renderBtnAppDownload() {
    let fileEnv = "dev";
    if (this.authService.isProd()) fileEnv = "prod";
    // let androidAppUrl = location.origin + "/assets/appstore/DOIT_BDG." + fileEnv + ".apk";
    // let iosAppUrl = "itms-services://" + "?action=download-manifest&amp;url=" + location.origin + "/assets/appstore/DOIT_BDG." + fileEnv + ".plist";
    let androidAppUrl = `https://demo-digitalization.vnptit.vn/appdownload/doit/DOIT_BDG.apk`;
    let iosAppUrl = `itms-services://?action=download-manifest&url=https://demo-digitalization.vnptit.vn/appdownload/doit/DOIT_BDG.plist`;
    let appDownloadHTML = `
      <a class="download" data-role="button" data-icon="arrow-d" data-mini="true" href="${androidAppUrl}">
        <img style="width:25%;height:auto" src="assets/images/icons/app-android.png">
      </a>
      <a class="download" data-role="button" data-icon="arrow-d" data-mini="true" href="${iosAppUrl}">
        <img style="width:25%;height:auto" src="assets/images/icons/app-ios.png">
      </a>`;
    document.getElementById("AppMoblieDownload").innerHTML = appDownloadHTML;
  }

  get Username() {
    return this.loginFormGroup.get('Username');
  }

  get Password() {
    return this.loginFormGroup.get('Password');
  }
  
  checkDeviceId(){
    this.deviceId = CacheAll.getCookie(CacheConst.DEVICE_ID);
    if (!this.deviceId) {
      let uuid = Basic.uuidGenerator();
      this.deviceId = "WEB-".concat(uuid);
      CacheAll.setCookie(CacheConst.DEVICE_ID, this.deviceId, TTL.DEVICEID);
    } else {
      if (!this.deviceId.startsWith("WEB-")) {
        this.deviceId = "WEB-".concat(this.deviceId);
       CacheAll.setCookie(CacheConst.DEVICE_ID, this.deviceId, TTL.DEVICEID);
      }
    }
  }
  
  //login
  submitLogin(){
    const form = this.loginFormGroup.value;
    this.loginData = {
      "username": null,
      "phone": null,
      "email": null,
      "password": this.authService.encryptedPassword(form.Password),
      //"password": form.Password,
      "deviceId": this.deviceId,
      "otpCode": null
  }
    let loginType = this.authService.checkLoginType(form.Username);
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
    this.authService.login(this.loginData).subscribe((rs) => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      // redirect to user if deviceid  
      if (result.code === 0 && result.data) {
        //check return URL
        if (!this.checkValidRedirectUrl(this.redirectUrl)) this.redirectUrl = SystemRoutingEnum.HOME;
        let data = result.data as LoginSuccessDataModel;
        let userId = data.user.id;
        let loginSession = new Date().getTime();
        CacheAll.setCookie(CacheConst.USER_ID, userId, TTL.TOKEN);
        CacheAll.setCookie(CacheConst.USER_IMAGE, data.user.avatarUrl, TTL.TOKEN);
        CacheAll.setCookie(CacheConst.USER_SESSION, loginSession+"", TTL.SESSION);
        CacheAll.setCookie(CacheConst.USER_TOKEN, data.accessToken, TTL.TOKEN);
        CacheAll.setCookie(CacheConst.USER_DETAIL, Base64.encode(JSON.stringify(data.user)), TTL.TOKEN);
        //notify and redirect
        this.toast.success(this.translate.instant('auth_login-success'));
        if (data.user && data.user.role && data.user.role.code === "ENTERPRISE") this.redirectUrl = SystemRoutingEnum.ENT_ROLE_HOME;
        this.routerService.navigateByUrl(this.redirectUrl).then(() => {
          window.location.reload();
        });
      } 
      // redirect to OTP if !deviceid  
      else if (result.code === 0 && !result.data){
        this.routerService.navigate(['auth/verify-account'], {queryParams: {redirectUrl: this.redirectUrl}});
      } 
      else if (result.code === 2 && !result.data){
        this.toast.error(result.message);
      }
      else {
        this.toast.error(this.translate.instant('auth_incorrect-user-pass'));
      }
    }, (error) => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  checkValidRedirectUrl(url: string) :boolean {
    if (!url || url === "/" || url.includes("auth")) return false;
    else return true;
  }

  checkLoginUser(){
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    if (this.token) {
      let role = this.authService.getCurrentRole();
      let redirectTo = SystemRoutingEnum.HOME; 
      if (role == "ENTERPRISE") redirectTo = SystemRoutingEnum.ENT_ROLE_HOME;
      this.routerService.navigate([redirectTo], {}).then(() => {
        window.location.reload();
      });
    }
  }

  closeAllModals() {
    this.modalService.dismissAll();
  }
}
