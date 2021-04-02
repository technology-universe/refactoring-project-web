import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { LoginModel, RegisterModel } from '@shared/models/auth.model';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Cache } from '@core/lib/cache';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  //global config
  apiUrl = environment.backEndApiURL;
  private loginUrl: string = '/auth';
  private redirectUrl: string = '/';

  constructor( private http: HttpClient, public routerService: Router, public toast: ToastrService, public translate: TranslateService ) { }

  isLoginUser(): boolean{
    let currentUser = Cache.getCache("currentUser");
    if (currentUser) return true;
    else return false;
  }

  // userLogin(data: LoginModel){
  //   const headers = new HttpHeaders({
  //     'Content-Type': 'application/json',
  //   });
  //   const url = this.apiUrl.concat(Constant.AUTH_USER_LOGIN);
  //   return this.http.post(url, data, {headers: headers});
  // }

  // userRegister(data: RegisterModel){
  //   const headers = new HttpHeaders({
  //     'Content-Type': 'application/json',
  //   });
  //   const url = this.apiUrl.concat(Constant.AUTH_USER_REGISTER);
  //   return this.http.post(url, data, {headers: headers});
  // }

  // //#region localstorage session (ttl: ms)
  // setWithExpiry(key, value, ttl) {
  //   const now = new Date()
  //   const item = {
  //     value: value,
  //     expiry: now.getTime() + ttl,
  //   }
  //   window.localStorage.setItem(key, JSON.stringify(item))
  // }

  // getWithExpiry(key) {
  //   const itemStr = localStorage.getItem(key)

  //   if (!itemStr) {
  //     return null
  //   }
  //   const item = JSON.parse(itemStr)
  //   const now = new Date()

  //   if (now.getTime() > item.expiry) {
  //     localStorage.removeItem(key)
  //     return null
  //   }
  //   return item.value
  // }
  // //#endregion
  // redirectToLoginPage(){
  //   if (!(this.routerService.url == '/' || this.routerService.url == '/auth/login' || this.routerService.url == '/auth/register' || this.routerService.url == '/auth/forget-password')){
  //     this.toast.error(this.translate.instant('auth_out-of-session'));
  //     this.routerService.navigate(['auth/login'], {});
  //   }
  // }

  // checkValidToken(token){
  //   const headers = new HttpHeaders({
  //     'Content-Type': 'application/json',
  //     'Authorization': token
  //   });
  //   const url = this.apiUrl.concat(Constant.PROJECT_GET_ALL);
  //   return this.http.get(url, {headers: headers});
  // }

  // checkToken(){
  //   let token  = this.getWithExpiry("token");
  //   if (!token) {
  //     this.redirectToLoginPage()
  //   } else {
  //     this.checkValidToken(token).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.error == 401){
  //         localStorage.removeItem("token");
  //         this.redirectToLoginPage();
  //       }
  //     }, error => {
  //       if (error.status == 401){
  //         localStorage.removeItem("token");
  //         this.redirectToLoginPage();
  //       }
  //     })
  //   }
  // }

}
