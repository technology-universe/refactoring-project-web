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
import { UserBPPermissionModel, CreateUserBPPermissionModel } from '@shared/models/user-permission.model';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root'
})
export class UserPermissionService {
  /**Kiểm tra nếu không phải ROLE ADMIN thì mới sử dụng Permission Service*/ 
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  pbApiUrl = environment.PB_API_URL;
  userId: string = "";
  _currentPermission: UserPermisisonModel[] = [];
  _isGetPerm: boolean = false;

  constructor(private http: HttpClient, private authService: AuthService, private routerService: Router, private _cookieService: CookieService) { 
    this.userId = this._cookieService.get(CacheConst.USER_ID);
    this.loadListLayerPermission();
  }

  isAdmin(){
    return this.authService.isAdmin();
  }

  getCurrentRole(){
    return this.authService.getCurrentRole();
  }

  getObjClassByCode(code: string, subCode: string){
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_BY_CODE)
                                  .replace("{code}", code);
    if (subCode) url = url.replace("{subCode}", subCode);
    else url = url.replace("&subCode={subCode}", "");
    return this.http.get(url);
  }
  getObjClassByMenuId(id: string){
    let url = this.systemApiUrl.concat(LayerConstant.OBJCLASS_BY_MENU_ID)
                                  .replace("{menuId}", id);
    return this.http.get(url);
    
  }
  deleteMenuObjClass(data: any) {
    const url = this.systemApiUrl.concat(Constant.SM_OBJCLASS_DELETE);
    return this.http.request<any>('DELETE', url, {
      body: data
    });
  }
  updateMenuObjClass(data: any){
    const url = this.systemApiUrl.concat(Constant.SM_OBJCLASS_CREATE);
    return this.http.post(url, data);
  }
  getCurrentPermission(callback) {
    if (this._currentPermission.length > 0) callback(this._currentPermission);
    else {
      this.getUserPermissionByToken().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._currentPermission = result.data;
          callback(this._currentPermission);
        } else {
          callback([]);
        }
      }, error => {
        callback([]);
      })
    }
  }

  getUserPermissionByToken(){
    const url = this.systemApiUrl.concat(Constant.AUTH_USER_PERMISSION);
    return this.http.get(url);
  }

  loadListLayerPermission() {
    this.getUserPermissionByToken().subscribe(rs => {
      const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._isGetPerm = true;
          this._currentPermission = result.data;
        }
    })
  }
  up

  checkPermissionForMap(objClass: ObjClassModel, type: PermissionType): boolean {
    const currentRole = this.getCurrentRole();
    if (this.isAdmin()) return true;
    else if (currentRole && currentRole != "ADMIN") {
      if (this._currentPermission.length == 0 && !this._isGetPerm) {
        this._isGetPerm = true;
        let allValidPerm = [] as UserPermisisonModel[];
        let permToCheck;
        let isHavePerm;
        for (let perm of this._currentPermission) {
          if (perm?.objClass?.id === objClass?.id) allValidPerm.push(perm);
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
        //--- Specialized for "LGSP" Role --- 
        if (currentRole == "LGSP" && type != PermissionType.view) isHavePerm = false;
        return isHavePerm;
      } else {
        let allValidPerm = [] as UserPermisisonModel[];
        let permToCheck;
        let isHavePerm;
        for (let perm of this._currentPermission) {
          if (perm?.objClass?.id === objClass?.id) allValidPerm.push(perm);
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
        //--- Specialized for "LGSP" Role --- 
        if (currentRole == "LGSP" && type != PermissionType.view) isHavePerm = false;
        return isHavePerm;
      }
    }
  }

  checkPermission(objClass: ObjClassModel, type: PermissionType){
    const currentRole = this.getCurrentRole();
    if (this.isAdmin()) return true;
    else if (currentRole && currentRole != "ADMIN") {
      if (this._currentPermission.length == 0 && !this._isGetPerm) {
        this.getUserPermissionByToken().subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._isGetPerm = true;
            this._currentPermission = result.data;
            let allValidPerm = [] as UserPermisisonModel[];
            let permToCheck;
            let isHavePerm;
            for (let perm of this._currentPermission) {
              if (perm?.objClass?.id === objClass?.id) allValidPerm.push(perm);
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
            //--- Specialized for "LGSP" Role --- 
            if (currentRole == "LGSP" && type != PermissionType.view) isHavePerm = false;
            return isHavePerm;
          }
        })
      } else {
        let allValidPerm = [] as UserPermisisonModel[];
        let permToCheck;
        let isHavePerm;
        for (let perm of this._currentPermission) {
          if (perm?.objClass?.id === objClass?.id) allValidPerm.push(perm);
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
        //--- Specialized for "LGSP" Role --- 
        if (currentRole == "LGSP" && type != PermissionType.view) isHavePerm = false;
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

  //#region Business Process Permission
  getCurrentUserPBPermissionByUserId(){
    const url = this.pbApiUrl.concat(Constant.GET_BP_PERMISSON).replace("{userId}", this.userId);
    return this.http.get(url);
  }

  getUserPBPermissionByUserId(userId: string){
    const url = this.pbApiUrl.concat(Constant.GET_BP_PERMISSON).replace("{userId}", userId);
    return this.http.get(url);
  }

  getUserPBPermissionByBaseStepId(baseStepId: string){ 
    const url = this.pbApiUrl.concat(Constant.GET_BP_PERMISSON_BY_BASE_STEP).replace("{baseStepId}", baseStepId);
    return this.http.get(url);
  }

  getListPagingUserPBPermission(userId: string, baseStepId: string, departmentId: string, page: number, sort: string, sortBy:string, searchKey: string) {
    let url = this.pbApiUrl.concat(Constant.GET_LIST_PAGING_BP_PERMISSON)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    if (userId) url = url.replace("{userId}", userId);
    else url = url.replace("&userId={userId}", "");
    if (baseStepId) url = url.replace("{baseStepId}", baseStepId);
    else url = url.replace("&baseStepId={baseStepId}", "");
    if (departmentId) url = url.replace("{departmentId}", departmentId);
    else url = url.replace("&departmentId={departmentId}", "");

    return this.http.get(url);
  }

  createUserPBPermission(data: CreateUserBPPermissionModel){
    const url = this.pbApiUrl.concat(Constant.CRUD_BP_PERMISSON).replace("/{id}", "");
    return this.http.post(url, data);
  }

  updateUserPBPermission(id: string, data: CreateUserBPPermissionModel){
    const url = this.pbApiUrl.concat(Constant.CRUD_BP_PERMISSON).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteUserPBPermission(id: string){
    const url = this.pbApiUrl.concat(Constant.CRUD_BP_PERMISSON).replace("{id}", id);
    return this.http.delete(url);
  }

  checkPermissionToAccessBPPage(baseStepCode: string){
    this.getCurrentUserPBPermissionByUserId().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let currentUserPBPermission = result.data as UserBPPermissionModel[];
        let isHavePerm = false;
        for (let perm of currentUserPBPermission) if (perm.baseStep.code === baseStepCode) isHavePerm = true;
        if (!isHavePerm) this.routerService.navigate(['error/401'], {queryParams: {}});
      } else {
        this.routerService.navigate(['error/401'], {queryParams: {}});
      }
    }, error => {
      this.routerService.navigate(['error/401'], {queryParams: {}});
    })
  }
  //#endregion
}
