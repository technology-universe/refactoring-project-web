import { Injectable } from '@angular/core';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Constant} from '@core/constant/api-system/Constant';
import { AuthService } from '@core/services/auth/auth.service';
import { CacheAll } from '@core/lib/cache';
import { UserDataModel } from '@shared/models/auth.model';
import { UpdateUserModel, ChangePassUserModel } from '../models/user.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  systemApiUrl = environment.SYSTEM_API_URL;
  //auth
  token: string;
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

  constructor( private http: HttpClient, private authService: AuthService) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    this.userId = CacheAll.getCookie(CacheConst.USER_ID)
  }

  getUserDetail(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.USER_DETAIL).replace('{user_id}', this.userId);
    return this.http.get(url, {headers: headers});
  }

  updateUser(data: UpdateUserModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.USER_UPDATE).replace('{user_id}', this.userId);
    return this.http.put(url, data, {headers: headers});
  }

  changePassUser(data: ChangePassUserModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.USER_CHANGE_PASS).replace('{user_id}', this.userId);
    return this.http.post(url, data, {headers: headers});
  }

  uploadAvatar(file: any){
    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.token
    });
    const formData = new FormData();
    formData.append('files', file);
    
    const url = this.systemApiUrl.concat(Constant.UPLOAD);
    return this.http.post(url, formData, {headers: headers});
  }
}
