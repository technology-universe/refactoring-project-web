import { Injectable } from '@angular/core';
import { 
  GroupPermissionModel, GroupPermissionActionModel, 
  PermissionObjectModel, PermissionObjectActionModel, 
  PermissionActionModel,
  UserPermissionActionModel,
  ObjClassActionModel, ObjClassModel
} from '../models/permission.model';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  token: string;

  GP_sampleData: GroupPermissionModel = {
    code: "",
    ​​createdAt: "",
    ​​​​id: "",
    ​​​​name: "",
    ​​​​status: 0,
    ​​​​statusUpdAt: "",
    ​​​​updatedAt: ""
  }

  PO_sampleData : PermissionObjectModel = {
    id: "",
    createdAt: "",
    updatedAt: "",
    status: 0,
    statusUpdAt: "",
    name: "",
    type: ""
  }

  OC_sampleData: ObjClassModel = {
    code: "",
    createdAt: "",
    funcModuleCode: "",
    hasPerm: 0,​​
    hasShape: 0, ​​
    iconUrl: "",  ​​
    id: "",​​
    layerUrl: "",  ​​
    name: "", ​​
    nameEn: "",  ​​
    shapeType: "",  ​​
    subCode: "",
  }

  //truyền thêm token xác thực khi gọi api ở comp
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }

  //#region GP_Group Permission
  GP_getListPaging(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_GP_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }

  GP_getList(searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_GP_GET_LIST)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }

  GP_detail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_GP_DETAIL).replace("{id}", id);    
    return this.http.get(url, {headers: headers});
  }

  GP_create(data: GroupPermissionActionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_GP_CREATE);    
    return this.http.post(url, data, {headers: headers});
  }

  GP_update(id: string, data: GroupPermissionActionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_GP_UPDATE).replace("{id}", id);    
    return this.http.put(url, data, {headers: headers});
  }

  GP_delete(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_GP_DELETE).replace("{id}", id);    
    return this.http.delete(url, {headers: headers});
  }

  GP_changeStatus(id: string, status: boolean){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let data = {
      status: status ? 1 : 0
    }
    const url = this.systemApiUrl.concat(Constant.SM_GP_UPDATE).replace("{id}", id);    
    return this.http.put(url, data, {headers: headers});
  }
  //#endregion
  //#region PO_Permission Object
  PO_getListPaging(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_PO_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }

  PO_getList(searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_PO_GET_LIST)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }

  PO_detail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_PO_DETAIL).replace("{id}", id);    
    return this.http.get(url, {headers: headers});
  }

  PO_create(data: PermissionObjectActionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_PO_CREATE);    
    return this.http.post(url, data, {headers: headers});
  }

  PO_update(id: string, data: PermissionObjectActionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_PO_UPDATE).replace("{id}", id);    
    return this.http.put(url, data, {headers: headers});
  }

  PO_delete(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_PO_DELETE).replace("{id}", id);    
    return this.http.delete(url, {headers: headers});
  }
  //#endregion

  //#region Object Class
  OC_getList(searchKey: string, funcModuleCode: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_GET_LIST)
                                        .replace("{searchKey}", searchKey)
                                        .replace("{funcModuleCode}", funcModuleCode);    
    return this.http.get(url, {headers: headers});
  }

  OC_detail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_DETAIL).replace("{id}", id);    
    return this.http.get(url, {headers: headers});
  }

  OC_update(id: string, data: ObjClassActionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_UPDATE).replace("{id}", id);    
    return this.http.put(url, data, {headers: headers});
  }

  OC_getListFuncModule(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.FUNC_MODULE_GET_LIST);    
    return this.http.get(url, {headers: headers});
  }
  //#endregion
  //#region Perm_Permission
  Perm_getListByGroupPermission(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_PERM_GET_LIST_BY_GP).replace("{id}", id);    
    return this.http.get(url, {headers: headers});
  }

  Perm_getList(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_PERM_GET_LIST);    
    return this.http.get(url, {headers: headers});
  }

  Perm_create(data: PermissionActionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_PERM_CREATE);    
    return this.http.post(url, data, {headers: headers});
  }

  Perm_update(id: string, data: PermissionActionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.SM_PERM_UPDATE).replace("{id}", id);    
    return this.http.put(url, data, {headers: headers});
  }
  //#endregion
  //#region UP_User Permission
  UP_getListByGroupPermission(id: string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_UP_GET_LIST_BY_GP).replace("{id}", id).replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }
  UP_create(data: UserPermissionActionModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_UP_CREATE);    
    return this.http.post(url, data, {headers: headers});
  }
  UP_deleteUserFromGroupPermission(groupPermissionId: string, userId: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_UP_DELETE_USER_FROM_GP).replace("{permGroupId}", groupPermissionId).replace("{userId}", userId);   
    return this.http.delete(url, {headers: headers});
  }
  //#endregion
}