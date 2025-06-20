import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { UsersModel, CreateUserModel, UpdateUserModel } from '../../shared/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  catApiUrl = environment.CAT_API_URL;
  userSample: UsersModel = {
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

  getListUsers(searchKey:string){
    const url = this.systemApiUrl.concat(Constant.SM_USER_GET_LIST).replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getListUsersByDepartmentId(searchKey:string, departmentId: string){
    let url = this.systemApiUrl.concat(Constant.SM_USER_GET_LIST_BY_DEPARTMENT_ID).replace("{searchKey}", searchKey);
    
    if (departmentId) url = url.replace("{departmentId}", departmentId);
    else url = url.replace("&departmentId={departmentId}", "");

    return this.http.get(url);
  }

  getListAllUsers(searchKey:string){
    const url = this.systemApiUrl.concat(Constant.SM_USER_GET_LIST).replace("{searchKey}", searchKey).concat('&isAll=true');
    return this.http.get(url);
  }

  getListPagingUsers(page: number, sort: string, sortBy:string, searchKey: string){
    const url = this.systemApiUrl.concat(Constant.SM_USER_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getListPagingUsersBySuperadmin(page: number, sort: string, sortBy:string, searchKey: string, domainId: string, isEnterprise: boolean){
    const url = this.systemApiUrl.concat(Constant.SM_USER_LIST_PAGING_BY_SUPERADMIN)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey)
                                        .replace("{domainId}", domainId)
                                        .replace("{isEnterprise}", isEnterprise.toString());
    return this.http.get(url);
  }

  getUserDetail(user_id: string){
    const url = this.systemApiUrl.concat(Constant.SM_USER_DETAIL).replace('{user_id}', user_id);
    return this.http.get(url);
  }

  createUser(data: CreateUserModel){
    const url = this.systemApiUrl.concat(Constant.SM_USER_CREATE);  
    return this.http.post(url, data);
  }

  createEnterpriseUser(data: CreateUserModel){
    const url = this.systemApiUrl.concat(Constant.SM_ENTERPRISE_USER_CREATE); 
    return this.http.post(url, data);
  }

  updateUser(user_id: string, data: UpdateUserModel){
    const url = this.systemApiUrl.concat(Constant.SM_USER_UPDATE).replace('{user_id}', user_id);
    return this.http.put(url, data);
  }

  deleteUser(user_id: string){
    const url = this.systemApiUrl.concat(Constant.SM_USER_DELETE).replace('{user_id}', user_id);
    return this.http.delete(url);
  }

  changeStatusUser(user_id: string, status: boolean){
    let data = {
      "newStatus": {
        code: status ? "1" : "0"
      }
    }
    const url = this.systemApiUrl.concat(Constant.SM_USER_CHANGE_STATUS).replace('{user_id}', user_id);
    return this.http.post(url, data);
  }

  resetPassUser(user_id: string){
    let data = {};
    const url = this.systemApiUrl.concat(Constant.SM_USER_RESET_PASS).replace('{user_id}', user_id);
    return this.http.post(url, data);
  }

  updateUserRole(user_id: string, role: string, domainId?: string){
    let data= { 
        code: role,
        domainId: domainId
    }
    const url = this.systemApiUrl.concat(Constant.SM_USER_CHANGE_ROLE).replace('{user_id}', user_id);
    return this.http.post(url, data);
  }
  

  getListRoles(){
    const url = this.systemApiUrl.concat(Constant.ROLE_GET_LIST);
    return this.http.get(url);
  }

  getListPositions(){
    const url = this.catApiUrl.concat(Constant.POSITION_GET_LIST);
    return this.http.get(url);
  }

  getListPositionsSaas(domainId: string = ''){
    const url = this.catApiUrl.concat(Constant.POSITION_GET_LIST).concat('?domainId=' + domainId);
    return this.http.get(url);
  }

  getListDepartments(){
    const url = this.catApiUrl.concat(Constant.DEPARTMENT_GET_LIST);
    return this.http.get(url);
  }

  getListDepartmentsSaas(domainId: string = ''){
    const url = this.catApiUrl.concat(Constant.DEPARTMENT_GET_LIST).concat('?domainId=' + domainId);
    return this.http.get(url);
  }

  // token-user
  getListTokenUserPaging(page: number, pageSize: number, searchKey: string) {
    const url = this.systemApiUrl.concat(Constant.SYS_USER_THIRD_PARTY_LIST_PAGING)
      .replace('{page}', page.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{searchKey}', searchKey);
    
    return this.http.get(url);
  }

  createTokenUser(data) {
    const url = this.systemApiUrl.concat(Constant.SYS_USER_THIRD_PARTY_CRUD)
      .replace('/{id}', '');

    return this.http.post(url, data);
  }

  updateTokenUser(id: string, data) {
    const url = this.systemApiUrl.concat(Constant.SYS_USER_THIRD_PARTY_CRUD)
      .replace('/{id}', '');

    return this.http.put(url, data);
  }

  getTokenUserById(id: string) {
    const url = this.systemApiUrl.concat(Constant.SYS_USER_THIRD_PARTY_CRUD)
      .replace('{id}', id);

    return this.http.get(url);
  }

  deleteTokenUser(id: string) {
    const url = this.systemApiUrl.concat(Constant.SYS_USER_THIRD_PARTY_CRUD)
      .replace('{id}', id);

    return this.http.delete(url);
  }

  // token
  getListTokenByUserId(userId: string) {
    const url = this.systemApiUrl.concat(Constant.TOKEN_THIRD_PARTY_BY_USER_ID)
      .replace('{id}', userId);

    return this.http.get(url);
  }

  createToken(data) {
    const url = this.systemApiUrl.concat(Constant.TOKEN_THIRD_PARTY_CRUD)
      .replace('/{id}', '');

    return this.http.post(url, data);
  }

  getTokenById(id: string) {
    const url = this.systemApiUrl.concat(Constant.TOKEN_THIRD_PARTY_CRUD)
      .replace('{id}', id);

    return this.http.get(url);
  }

  updateToken(id: string, data) {
    const url = this.systemApiUrl.concat(Constant.TOKEN_THIRD_PARTY_CRUD)
      .replace('{id}', id);

    return this.http.put(url, data);
  }

  deleteToken(id: string) {
    const url = this.systemApiUrl.concat(Constant.TOKEN_THIRD_PARTY_CRUD)
      .replace('{id}', id);

    return this.http.delete(url);
  }

  sendTokenToMail(id: string) {
    const url = this.systemApiUrl.concat(Constant.TOKEN_THIRD_PARTY_EMAIL)
      .replace('{id}', id);

    return this.http.post(url, {});
  }
}
