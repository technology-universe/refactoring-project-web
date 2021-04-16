import { Injectable } from '@angular/core';
import { UserModel } from '../models/user.model';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { UserDataModel } from '@shared/models/auth.model';
import { CacheAll } from '@core/lib/cache';
import { UsersModel } from '../../shared/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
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

  sampleDataAdmin: UserModel = {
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

  listUser: UserModel[] = [this.sampleDataAdmin];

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
    status: 1,
    statusUpdAt: "",
    id: "",
    createdAt: "",
    unit: {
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
    gender: ""
  }

  //truyền thêm token xác thực khi gọi api ở comp
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie("token");
    for (let i = 0; i < 10; i++){
      this.listUser.push(this.sampleData)
      this.listUser.push(this.sampleDataD)
    }
  }

  getListUsers(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_USER_GET_LIST);
    return this.http.get(url, {headers: headers});
  }

  _getUserDetail(user_id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_USER_DETAIL).replace('{user_id}', user_id);
    return this.http.get(url, {headers: headers});
  }

  changeStatusUser(user_id: string, status: boolean){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let data = {
      "newStatus": status ? 1 : 0
    }
    const url = this.systemApiUrl.concat(Constant.SM_USER_CHANGE_STATUS).replace('{user_id}', user_id);
    return this.http.post(url, data, {headers: headers});
  }

  //OLD API
  getUserDetail(id: number) {
    if (id == 1) return this.sampleData;
    else if (id == 99) return this.sampleDataAdmin;
    else return this.sampleDataD;
    
  }

  getUserForPermission(){
    let data = [this.sampleData, this.sampleDataD] as UserModel[]
    return data
  }
}
