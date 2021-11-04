import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { UserPermisisonModel, ObjClassModel} from '@shared/models/user-permission.model';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { PermissionType } from '../enums/permission.enum';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';

@Injectable({
  providedIn: 'root'
})
export class UserPermissionService {
  /**Kiểm tra nếu không phải ROLE ADMIN thì mới sử dụng Permission Service*/ 
  systemApiUrl = environment.SYSTEM_API_URL;
  token: string = "";
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _currentPermission: UserPermisisonModel[] = [];

  constructor(private http: HttpClient, private authService: AuthService) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
  }

  isAdmin(){
    return this._isAdmin;
  }

  getCurrentRole(){
    return this._currentRole;
  }

  getObjClassByCode(code: string, subCode: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_BY_CODE)
                                  .replace("{code}", code);
    if (subCode) url = url.replace("{subCode}", subCode);
    else url = url.replace("&subCode={subCode}", "");

    return this.http.get(url, {headers: headers});
  }

  getCurrentPermission(callback) {
    if (this._currentPermission.length > 0) callback(this._currentPermission);
    else {
      try {
        this.getUserPermissionByToken().subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._currentPermission = result.data;
            callback(this._currentPermission);
          } else {
            console.error(result.message);
            callback([]);
          }
        }, error => {
          console.error(error.statusText);
          callback([]);
        })
      } catch (error) {
        console.error(error.statusText);
        callback([]);
      }
    }
  }

  getUserPermissionByToken(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.AUTH_USER_PERMISSION);
    return this.http.get(url, {headers: headers});
  }

  checkPermission(objClass: ObjClassModel, type: PermissionType){
    if (this._isAdmin) return true;
    else if (this._currentRole && this._currentRole != "ADMIN") {
      if (this._currentPermission.length == 0) {
        try {
          this.getUserPermissionByToken().subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              this._currentPermission = result.data;
              let allValidPerm = [] as UserPermisisonModel[];
              let permToCheck;
              let isHavePerm;
              for (let perm of this._currentPermission) {
                if (perm.objClass.id === objClass.id) allValidPerm.push(perm);
              }
              if (allValidPerm.length > 0) {
                permToCheck = this.mergePermission(allValidPerm);
                if (permToCheck) {
                  isHavePerm = this.checkByType(permToCheck, type)
                } else {
                  isHavePerm = false;
                }
              } else {
                isHavePerm = false;
              }
              return isHavePerm;
            } else {
              console.error(result.message);
            }
          }, error => {
            console.error(error.statusText);
          })
        } catch (error) {
          console.error(error.statusText);
        }
      } else {
        let allValidPerm = [] as UserPermisisonModel[];
        let permToCheck;
        let isHavePerm;
        for (let perm of this._currentPermission) {
          if (perm.objClass.id === objClass.id) allValidPerm.push(perm);
        }
        if (allValidPerm.length > 0) {
          permToCheck = this.mergePermission(allValidPerm);
          if (permToCheck) {
            isHavePerm = this.checkByType(permToCheck, type)
          } else {
            isHavePerm = false;
          }
        } else {
          isHavePerm = false;
        }
        return isHavePerm;
      }
    }
  }

  checkByType(perm: UserPermisisonModel, type: PermissionType){
    switch (type) {
      case "view":
        if (perm.allowView === 1) return true;
        else return false;
      case "update":
        if (perm.allowUpdate === 1 && perm.allowView === 1) return true;
        else return false;
      case "create":
        if (perm.allowCreate === 1 && perm.allowView === 1) return true;
        else return false;
      case "delete":
        if (perm.allowDelete === 1 && perm.allowView === 1) return true;
        else return false;
      default:
        return false;
    }
  }

  mergePermission(perms: UserPermisisonModel[]){
    let returnData = new UserPermisisonModel;
    for (let perm of perms){
      if (returnData) {
        returnData.allowView = returnData.allowView || perm.allowView;
        returnData.allowCreate = returnData.allowCreate || perm.allowCreate;
        returnData.allowUpdate = returnData.allowUpdate || perm.allowUpdate;
        returnData.allowDelete = returnData.allowDelete || perm.allowDelete;
      } else {
        returnData = perm;
      }
    }
    return returnData;
  }
}
