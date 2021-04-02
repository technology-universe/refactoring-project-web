import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LoginModel } from '@shared/models/auth.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Cache } from '@core/lib/cache';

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
  //disable login
  isDisabledLogin: boolean = false;
  timeout: number = 0;

  isShowLoading: boolean = false;

  constructor(public authService: AuthService, public toast: ToastrService, public routerService: Router, public translate: TranslateService) { }

  ngOnInit() {
    this.loginForm = new LoginModel;
    this.loginFormGroup = new FormGroup({
      'Username': new FormControl(this.loginForm.uname, [Validators.required]),
      'Password': new FormControl(this.loginForm.upassword, [Validators.required])
    });
    // this.token = this.authService.getWithExpiry("token");
    // if (this.token) this.routerService.navigate(['/domain-management']);
    this.checkDisabledLogin();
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
    if (form.Username === "admin" && form.Password === "Vnpt@123") {
      Cache.cache("currentUser", form.Username + ":" + form.Password);
      this.toast.success(this.translate.instant('auth_login-success'));
      this.routerService.navigate(['system-management/user']);
    } else {
      this.toast.error(this.translate.instant('auth_incorrect-user-pass'));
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
