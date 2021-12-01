import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { UsersModel, CreateUserModel, UpdateUserModel } from '../../shared/models/user.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  token: string;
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

  //truyền thêm token xác thực khi gọi api ở comp
  constructor(private http: HttpClient) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }

  getListUsers(searchKey:string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_USER_GET_LIST).replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  getListPagingUsers(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_USER_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    return this.http.get(url, {headers: headers});
  }

  getUserDetail(user_id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_USER_DETAIL).replace('{user_id}', user_id);
    return this.http.get(url, {headers: headers});
  }

  createUser(data: CreateUserModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_USER_CREATE);
    return this.http.post(url, data, {headers: headers});
  }

  updateUser(user_id: string, data: UpdateUserModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_USER_UPDATE).replace('{user_id}', user_id);
    return this.http.put(url, data, {headers: headers});
  }

  deleteUser(user_id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_USER_DELETE).replace('{user_id}', user_id);
    return this.http.delete(url, {headers: headers});
  }

  changeStatusUser(user_id: string, status: boolean){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let data = {
      "newStatus": {
        code: status ? "1" : "0"
      }
    }
    const url = this.systemApiUrl.concat(Constant.SM_USER_CHANGE_STATUS).replace('{user_id}', user_id);
    return this.http.post(url, data, {headers: headers});
  }

  resetPassUser(user_id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let data = {};
    const url = this.systemApiUrl.concat(Constant.SM_USER_RESET_PASS).replace('{user_id}', user_id);
    return this.http.post(url, data, {headers: headers});
  }

  updateUserRole(user_id: string, role: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let data= { 
        "code": role
    }
    const url = this.systemApiUrl.concat(Constant.SM_USER_CHANGE_ROLE).replace('{user_id}', user_id);
    return this.http.post(url, data, {headers: headers});
  }
  

  getListRoles(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.ROLE_GET_LIST);
    return this.http.get(url, {headers: headers});
  }
  getListPositions(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.mainApiUrl.concat(Constant.POSITION_GET_LIST);
    return this.http.get(url, {headers: headers});
  }
  getListDepartments(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.mainApiUrl.concat(Constant.DEPARTMENT_GET_LIST);
    return this.http.get(url, {headers: headers});
  }
}
