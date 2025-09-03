import { Injectable } from '@angular/core';
import {environment} from '@env/environment';
import {HttpClient} from '@angular/common/http';
import {Constant} from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { UserDataModel } from '@shared/models/auth.model';
import { UpdateUserModel, ChangePassUserModel } from '../models/user.model';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  //auth
  userId: string;

  userSample: UserDataModel = {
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

  constructor(private http: HttpClient, private _cookieService: CookieService) {}

  getUserDetail(){
    const userId = this._cookieService.get(CacheConst.USER_ID)
    const url = this.systemApiUrl.concat(Constant.USER_DETAIL).replace('{user_id}', userId);
    return this.http.get(url);
  }

  updateUser(data: UpdateUserModel){
    const userId = this._cookieService.get(CacheConst.USER_ID)
    const url = this.systemApiUrl.concat(Constant.USER_UPDATE).replace('{user_id}', userId);
    return this.http.put(url, data);
  }

  changePassUser(data: ChangePassUserModel){
    const userId = this._cookieService.get(CacheConst.USER_ID)
    const url = this.systemApiUrl.concat(Constant.USER_CHANGE_PASS).replace('{user_id}', userId);
    return this.http.post(url, data);
  }

  uploadAvatar(file: any){
    const formData = new FormData();
    formData.append('files', file);
    formData.append('FileType', 'Avatar');

    const url = this.systemApiUrl.concat(Constant.UPLOAD_NEW);
    return this.http.post(url, formData);
  }
  getListUsersByDepartmentId(searchKey:string, departmentId: string){
    let url = this.systemApiUrl.concat(Constant.SM_USER_GET_LIST_BY_DEPARTMENT_ID)
    .replace("{searchKey}", searchKey);

    if (departmentId) url = url.replace("{departmentId}", departmentId);
    else url = url.replace("&departmentId={departmentId}", "");

    return this.http.get(url);
  }
  getListLetterUsersByDepartmentId(page: number,searchKey:string, departmentId: string, baseStepId: string){
    let url = this.mainApiUrl.concat(Constant.SM_LETTER_USER_GET_LIST_BY_DEPARTMENT_ID)
    .replace("{page}", "" + page)
    .replace("{searchKey}", searchKey);

    if (departmentId) url = url.replace("{departmentId}", departmentId);
    else url = url.replace("&departmentId={departmentId}", "");
    if (baseStepId) url = url.replace("{baseStepId}", baseStepId);
    else url = url.replace("&baseStepId={baseStepId}", "");

    return this.http.get(url);
  }
  getListAllUsers(searchKey:string){
    const url = this.systemApiUrl.concat(Constant.SM_USER_GET_LIST).replace("{searchKey}", searchKey).concat('&isAll=true');
    return this.http.get(url);
  }
}
