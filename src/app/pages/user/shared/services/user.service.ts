import { Injectable } from '@angular/core';
import {environment} from '@env/environment';
import {UserModel} from '../models/user.model';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Constant} from '@core/constant/api-system/Constant';
import { AuthService } from '@core/services/auth/auth.service';
import { CacheAll } from '@core/lib/cache';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  systemApiUrl = environment.SYSTEM_API_URL;
  //auth
  token: string;
  
  sampleData: UserModel = {
    id: 99,
    name : "Administrator",
    username : "admin",
    password : "Vnpt@123",
    organization : "Quản trị hệ thống",
    authorize : 1,
    last_updated: "2021/03/15",
    created_date : "2021/03/15",
    img_url: "assets/images/icons/avatar.jpg",
    phone: "0919911991",
    mail: "admin@sctbd.vn"
  }

  //truyền thêm token xác thực khi gọi api ở comp
  constructor( private http: HttpClient, private authService: AuthService) {
    this.token = CacheAll.getCookie("token");
  }

  getUserDetail() {
     return this.sampleData;
  }

  _getUserDetail(user_id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.USER_DETAIL).replace('{user_id}', user_id);

    return this.http.get(url, {headers: headers});
  }

}
