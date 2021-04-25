import {Injectable } from '@angular/core';
import {GenderModel} from '../models/gender.model';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {CacheAll } from '@core/lib/cache';
import {Constant} from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class GenderService {
  systemApiUrl = environment.MAIN_API_URL_LOCAL;
  //auth
  token: string;
  userId: string;
  
  //truyền thêm token xác thực khi gọi api ở comp
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie("token");
    this.userId = CacheAll.getCookie("user_id");
  }

  getAllGenders() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.GENDER_LIST);
    return this.http.get(url, {headers: headers});
  }

  getGenderDetail(id: string) {

  }

  updateGender(data: GenderModel){

  }

  createGender(data: any){

  }

  delete(id: string){

  }

}