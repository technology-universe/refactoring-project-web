import { Injectable } from '@angular/core';
import {UserModel} from '../models/user.model';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Constant} from '@core/Constant';
import {ApiReturnModel} from '@shared/models/global.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  //auth
  apiUrl = environment.backEndApiURL;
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
  constructor( private http: HttpClient) {
   
  }

  getUserDetail() {
     return this.sampleData;
  }

}
