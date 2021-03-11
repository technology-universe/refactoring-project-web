import { Component, OnInit } from '@angular/core';
import {Router} from '@angular/router';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {LoginModel} from '../../../shared/models/auth.model';
import {ApiReturn} from '../../../shared/models/global.model';
import { AuthService } from '../../../core/services/auth/auth.service';
import {ToastrService} from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import {Cache} from '../../../core/lib/cache';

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
    //this.checkLang();
    Cache.deleteCacheUser();
    this.loginForm = new LoginModel;
    this.loginFormGroup = new FormGroup({
      'Username': new FormControl(this.loginForm.uname, [Validators.required]),
      'Password': new FormControl(this.loginForm.upassword, [Validators.required])
    });
    this.token = this.authService.getWithExpiry("token");
    if (this.token) this.routerService.navigate(['/domain-management']);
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
    this.routerService.navigate(['data-management']);
  }
  // submitLogin(){
  //   try {
  //     const form = this.loginFormGroup.value;
  //     this.isShowLoading = true;
  //     this.loginData = {
  //       uname: form.Username,
  //       upassword: form.Password,
  //       isRefresh: false
  //     }

  //     var statusTag = document.getElementById("loginStatus") as HTMLElement;
  //     statusTag.innerHTML = "";

  //     this.authService.userLogin(this.loginData).subscribe(rs => {
  //       this.isShowLoading = false;
  //       let result = rs as ApiReturn;
  //       if(result.status){
  //         this.toast.success(this.translate.instant('auth_login-success'));
  //         //reset login failed & cache data
  //         this.numberOfLoginFailed = 5;
  //         Cache.cache("userId", result.result.user_id);
  //         this.authService.setWithExpiry("token", result.result.token, 86400000);
  //         //check 1st login
  //         if(!result.result.LastProjectID) {
  //           this.routerService.navigate(['projects/create']);
  //         } else {
  //           Cache.cache("selectedProjectId", result.result.LastProjectID);
  //           //redirect to Overview & Reload
  //           this.routerService.navigate(['/domain-management'])
  //           .then(() => {
  //             window.location.reload();
  //           });
  //         }
  //       } else if (!result.status && result.error == 401) {
  //         this.numberOfLoginFailed--;
  //         if (this.numberOfLoginFailed > 0){
  //           statusTag.innerHTML = "<p style='color:red; font-size:0.7rem; margin-left: 1.5rem; padding-bottom: .5rem;'>" + this.translate.instant('auth_incorrect-user-pass') + "</p>";
  //         } else {
  //           statusTag.innerHTML = "<p style='color:red; font-size:0.7rem; margin-left: 1.5rem; padding-bottom: .5rem;'>" + this.translate.instant('auth_incorrect-warning').replace('{time}',60+'') + "</p>";
  //           this.startTimeOutOfLogin(60);
  //         }
  //       }
  //     }, error => {
  //       this.isShowLoading = false;
  //       if (error.status == 401){
  //         this.numberOfLoginFailed--;
  //         if (this.numberOfLoginFailed > 0){
  //           statusTag.innerHTML = "<p style='color:red; font-size:0.7rem; margin-left: 1.5rem; padding-bottom: .5rem;'>" + this.translate.instant('auth_incorrect-user-pass') + "</p>";
  //         } else {
  //           statusTag.innerHTML = "<p style='color:red; font-size:0.7rem; margin-left: 1.5rem; padding-bottom: .5rem;'>" + this.translate.instant('auth_incorrect-warning').replace('{time}',60+'') + "</p>";      
  //           Cache.cache("_deny_time_out", "60");
  //           this.startTimeOutOfLogin(60);
  //         }
  //       } else {
  //         this.toast.error(this.translate.instant('error_system'));
  //       }
  //     })
  //   } catch (error) {
  //     throw new Error(error);
  //   }
  // }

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

  //change language
  changeLanguage(){
    let currentLang = document.getElementById("languageToggle") as HTMLAnchorElement;
    if (currentLang.innerHTML.includes("england.png")){
      currentLang.innerHTML = '<img src="../../../assets/images/flags/vietnam.png" alt="VI" width="29" height="17">';
      this.translate.use("vi");
      localStorage.setItem("webLang","vi");
    } else {
      currentLang.innerHTML = '<img src="../../../assets/images/flags/england.png" alt="EN" width="29" height="17">';
      this.translate.use("en");
      localStorage.setItem("webLang","en");
    }
  }

  checkLang(){
    let langCode = localStorage.getItem("webLang");
    if (langCode === "vi"){
      this.translate.use("vi");
    } else {
      this.translate.use("en");
      localStorage.setItem("webLang","en");
    }
  }
}
