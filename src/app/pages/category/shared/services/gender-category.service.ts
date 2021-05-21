import {Injectable } from '@angular/core';
import {GenderModel} from '../models/gender.model';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {CacheAll } from '@core/lib/cache';
import {Constant} from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class GenderService {
  systemApiUrl = environment.MAIN_API_URL_LOCAL;
  
  token: string;
  userId: string;
  
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
  }

  getAllGenders() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.GENDER_LIST);
    return this.http.get(url, {headers: headers});
  }

  searchGenders(sortBy: string, sortOrder: string, searchKey: string) {
    const url = this.systemApiUrl.concat(Constant.GENDER_SEARCH).replace("{sortBy}", sortBy)
                                                    .replace("{sortOrder}", sortOrder)
                                                    .replace("{searchKey}", searchKey)
    const headers = new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + this.token
    });

    return this.http.get(url, {headers: headers})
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