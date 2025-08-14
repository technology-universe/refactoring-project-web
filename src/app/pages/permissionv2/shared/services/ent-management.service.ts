import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { UsersModel, CreateUserModel, UpdateUserModel } from '../models/user.model';
import { AcceptEnterpriseModel } from '../models/enterprise.model';

@Injectable({
  providedIn: 'root'
})
export class EntManagementService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  entSample: UsersModel = {
    birthday: "",
    address: "",
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    role: {
        code: "",
        name: "",
        id: ""
    },
    updatedAt: "",
    status: {
      code: "",
      name: "",
      id: ""
    },
    statusUpdAt: "",
    id: "",
    createdAt: "",
    department: {
      code: "",
      name: "",
      id: ""
    },
    position: {
      code: "",
      name: "",
      id: ""
    }, 
    avatarUrl: "",
    phone: "",
    secondPhone: "",
    gender: {
      code: "",
      name: "",
      id: ""
    }
  }

  constructor(private http: HttpClient) { }

  getListEnterpriseUsers(searchKey:string){
    const url = this.systemApiUrl.concat(Constant.SM_ENT_USER_GET_LIST).replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getListEnterpriseUsersBySuperAdmin(domainId: string, permissionGroupId:string){
    const url = this.systemApiUrl.concat(Constant.SM_ENT_USER_GET_LIST_BY_SUPERADMIN)
    .replace("{domainId}", domainId)
    .replace("{permissionGroupId}", permissionGroupId);
    return this.http.get(url);
  }

  getListPagingEnterpriseUsers(page: number, sort: string, sortBy: string, searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_ENT_USER_GET_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  acceptEnterpriseUser(acceptUser: AcceptEnterpriseModel){
    const url = this.mainApiUrl.concat(Constant.SM_ENT_ACCEPT);
    return this.http.put(url, acceptUser);
  }

  getListPagingEnterprise(page: number, sort: string, sortBy: string, searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_ENT_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url);
  }

  getListEnterprise(searchKey:string){
    const url = this.systemApiUrl.concat(Constant.SM_ENT_GET_LIST).replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  createEntUser(data){
    const url = this.systemApiUrl.concat(Constant.SM_ENT_CRUD).replace("/{id}", "");
    return this.http.post(url, data);
  }

  readEntUser(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_ENT_CRUD).replace('{id}', id);
    return this.http.get(url);
  }

  updateEntUser(id: string, data: UpdateUserModel){
    const url = this.systemApiUrl.concat(Constant.SM_ENT_CRUD).replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteEntUser(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_ENT_CRUD).replace('{id}', id);
    return this.http.delete(url);
  }
}
