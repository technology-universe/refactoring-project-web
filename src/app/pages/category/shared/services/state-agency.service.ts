import {Injectable } from '@angular/core';
import {StateAgencyModel} from '../models/state-agency';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {CacheAll } from '@core/lib/cache';
import {Constant} from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class StateAgencyService {
  ApiUrl = environment.MAIN_API_URL_LOCAL;
  //auth
  token: string;
  userId: string;
  
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
  }

  getAllStateAgencies() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.ApiUrl.concat(Constant.STATEAGENCY_LIST);
    return this.http.get(url, {headers: headers});
  }

  searchStateAgencies(sortBy: string, sortOrder: string, searchKey: string) {
    const url = this.ApiUrl.concat(Constant.STATEAGENCY_SEARCH).replace("{sortBy}", sortBy)
                                                    .replace("{sortOrder}", sortOrder)
                                                    .replace("{searchKey}", searchKey)
    const headers = new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + this.token
    });

    return this.http.get(url, {headers: headers})
  }

  getByParentCode(parentCode: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.ApiUrl.concat(Constant.STATEAGENCY_GET_BY_PARENTCODE).replace('{id}', parentCode);
    return this.http.get(url, {headers: headers});
  }

  getStateAgencyDetail(id: string) {

  }

  updateStateAgency(data: StateAgencyModel){

  }

  createStateAgency(data: any){

  }

  delete(id: string){

  }

}