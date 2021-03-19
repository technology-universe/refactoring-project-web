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
    id: 1,
    name : "Nguyễn Văn A",
    username : "nguyenvana",
    password : "Nguyenvana@123",
    organization : "Phòng QLCN",
    authorize : 0,
    last_updated: "2021/03/15",
    created_date : "2021/03/15",
    img_url: "assets/images/faces-clipart/pic-4.png",
    phone: "0987654321",
    mail: "nguyenvana@gmail.com"
  }

  sampleDataD: UserModel = {
    id: 2,
    name : "Lê Thị D",
    username : "lethid",
    password : "Lethid@123",
    organization : "Lãnh đạo Sở",
    authorize : 1,
    last_updated: "2021/03/15",
    created_date : "2021/03/15",
    img_url: "assets/images/faces-clipart/pic-3.png",
    phone: "0987654322",
    mail: "lethid@sctbd.vn"
  }

  listUser: UserModel[] = [];

  //truyền thêm token xác thực khi gọi api ở comp
  constructor( private http: HttpClient) {
    for (let i = 0; i < 10; i++){
      this.listUser.push(this.sampleData)
      this.listUser.push(this.sampleDataD)
    }
  }

  getAllUsers() {
    return this.listUser;
  }

  getUserDetail(id: number) {
    if (id == 1) return this.sampleData;
    else return this.sampleDataD;
    
  }

  getUserForPermission(){
    let data = [this.sampleData, this.sampleDataD] as UserModel[]
    return data
  }
}
