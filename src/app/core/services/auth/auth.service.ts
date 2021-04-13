import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { LoginModel, UserDataModel, ResetPassModel } from '@shared/models/auth.model';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  systemApiUrl = environment.SYSTEM_API_URL;
  loginData: LoginModel;

  constructor( private http: HttpClient, public routerService: Router, public toast: ToastrService, public translate: TranslateService ) { }

  isLoginUser(): boolean{
    let token = CacheAll.getCookie("token");
    if (token) return true;
    else return false;
  }

  checkLoginType(str: string){
    if (str.includes('@') && str.includes('.')){
      return 'mail';
    } else if (!isNaN(parseFloat(str))){
      return 'phone';
    } else {
      return 'username';
    }
  }

  login(data: LoginModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    
    const url = this.systemApiUrl.concat(Constant.AUTH_LOGIN);
    this.loginData = data;

    return this.http.post(url, data, {headers: headers});
  }

  resetPassword(data: ResetPassModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    const url = this.systemApiUrl.concat(Constant.AUTH_RESET_PASS);

    return this.http.post(url, data, {headers: headers});
  }

  redirectToLoginPage(){
    if (!(this.routerService.url == '/' || this.routerService.url == '/auth/login' || this.routerService.url == '/auth/forget-password')){
      this.toast.error(this.translate.instant('auth_out-of-session'));
      this.routerService.navigate(['auth/login'], {});
    }
  }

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
