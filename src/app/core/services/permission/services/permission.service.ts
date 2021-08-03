import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { LoginModel, UserDataModel, ResetPassModel } from '@shared/models/auth.model';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@core/lib/encode';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  /**Kiểm tra nếu không phải ROLE ADMIN thì mới sử dụng Permission Service*/ 
  systemApiUrl = environment.SYSTEM_API_URL;
  token: string = "";
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _currentPermission: any = [];

  constructor(private http: HttpClient, private authService: AuthService) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
  }

  getUserPermission(callback) {
    if (this._currentPermission) callback(this._currentPermission);
    else {
      try {
        this.getCurrentPermission().subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._currentPermission = result.data;
            callback(this._currentPermission);
          } else {
            console.error(result.message);
            callback(null);
          }
        }, error => {
          console.error(error.statusText);
          callback(null);
        })
      } catch (error) {
        console.error(error.statusText);
        callback(null);
      }
    }
  }

  getCurrentPermission(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.AUTH_USER_PERMISSION);
    return this.http.get(url, {headers: headers});
  }

  checkPermission(objCode, objSubCode, type){
    if (this._isAdmin) return true;
    else if (this._currentRole && this._currentRole != "ADMIN") {
      //check has objclass in permission?
      if (this.checkByObjClass(objCode, objSubCode)){
        //check permission type = 1|0 and return true|false
        //type: view|update|create|delete
        return true;
      } else {
        return false
      }
    }
  }

  checkByObjClass(objCode, objSubCode){
    return true
  }

}
