import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LoginModel, LoginSuccessDataModel } from '@shared/models/auth.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Cache, CacheAll } from '@core/lib/cache';
import { Basic } from '@core/lib/basic';
import { TTL } from '@core/constant/ttl';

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
  numberOfLoginFailed: number = 5;
  token: string;
  deviceId: string;
  //disable login
  isDisabledLogin: boolean = false;
  timeout: number = 0;

  isShowLoading: boolean = false;

  constructor(public authService: AuthService, public toast: ToastrService, public routerService: Router, public translate: TranslateService) { }

  ngOnInit() {
    this.loginForm = new LoginModel;
    this.loginFormGroup = new FormGroup({
      'Username': new FormControl('', [Validators.required]),
      'Password': new FormControl('', [Validators.required])
    });
    // this.token = this.authService.getWithExpiry("token");
    // if (this.token) this.routerService.navigate(['/domain-management']);
    // this.checkDisabledLogin();
    this.checkDeviceId();
  }

  get Username() {
    return this.loginFormGroup.get('Username');
  }

  get Password() {
    return this.loginFormGroup.get('Password');
  }
  
  //login & disabled login
  submitLogin(){
    const form = this.loginFormGroup.value;
    this.loginData = {
      "username": null,
      "phone": null,
      "email": null,
      "password": form.Password,
      "deviceId": this.deviceId,
      "otpCode": null
  }
    let loginType = this.authService.checkLoginType(form.Username);
    switch (loginType) {
      case 'mail':
        this.loginData.email = form.Username;
        break;
      case 'phone':
        this.loginData.phone = form.Username;
        break;
      default:
        this.loginData.username = form.Username;
        break;
    }
    this.isShowLoading = true;
    try {
      this.authService.login(this.loginData).subscribe((rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        console.log(result)
        // redirect to user if deviceid  
        if (result.code === 0 && result.data) {
          let data = result.data as LoginSuccessDataModel;
          let userId = data.user.id;
          CacheAll.setCookie("user_id", userId, TTL.TOKEN);
          CacheAll.setCookie("token", data.accessToken, TTL.TOKEN);
          //notify and redirect
          this.toast.success(this.translate.instant('auth_login-success'));
          this.routerService.navigate(['user']);
        } 
        // redirect to OTP if !deviceid  
        else if (result.code === 0 && !result.data){
          this.routerService.navigate(['auth/verify-account']);
        } 
        else {
          this.toast.error(this.translate.instant('auth_incorrect-user-pass'));
        }
      }, (error) => {
        this.isShowLoading = false;
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  checkDeviceId(){
    this.deviceId = CacheAll.getCookie("deviceId");
    if (!this.deviceId) {
      this.deviceId = Basic.uuidGenerator()
      CacheAll.setCookie("deviceId", this.deviceId, TTL.DEVICEID);
    }
  }
  
  startTimeOutOfLogin(timeout:number){
    this.isDisabledLogin = true;
    if (timeout <= 0){
      this.isDisabledLogin = false;
      var statusTag = document.getElementById("loginStatus") as HTMLElement;
      statusTag.innerHTML = "";
    } else {
      setTimeout(() => {
        timeout--;
        var statusTag = document.getElementById("loginStatus") as HTMLElement;
        statusTag.innerHTML = "<p style='color:red; font-size:0.7rem; margin-left: 1.5rem; padding-bottom: .5rem;'>" + this.translate.instant('auth_incorrect-warning').replace('{time}',timeout+'') + "</p>";      
        Cache.cache("_deny_time_out", timeout+"");
        this.startTimeOutOfLogin(timeout);
      }, 1000);
    }
  }

  checkDisabledLogin(){
    if (!isNaN(parseInt(Cache.getCache("_deny_time_out")))){
      console.log(Cache.getCache("_deny_time_out"))
      let timeout = parseInt(Cache.getCache("_deny_time_out"));
      this.startTimeOutOfLogin(timeout);
    }
  }

  
}
