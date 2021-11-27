import {Injectable } from '@angular/core';
import {AdministrativeDocumentTypeModel} from '../models/administrative-document-type';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {CacheAll } from '@core/lib/cache';
import {Constant} from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class AdministrativeDocumentTypeService {
  mainApiUrl = environment.MAIN_API_URL;
  //auth
  token: string;
  userId: string;
  
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
  }

  getAllAdministrativeDocumentTypes() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(Constant.ADMSTRDOCTYPE_LIST);
    return this.http.get(url, {headers: headers});
  }

  searchAdministrativeDocumentTypes(sortBy: string, sortOrder: string, searchKey: string) {
    const url = this.mainApiUrl.concat(Constant.ADMSTRDOCTYPE_SEARCH).replace("{sortBy}", sortBy)
                                                    .replace("{sortOrder}", sortOrder)
                                                    .replace("{searchKey}", searchKey)
    const headers = new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + this.token
    });

    return this.http.get(url, {headers: headers})
  }

  create(data: any) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.mainApiUrl.concat(Constant.ADMSTRDOCTYPE_CRUD).replace("/{id}", "");
    return this.http.post(url, data, { headers: headers });
  }

  update(data: any, id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.mainApiUrl.concat(Constant.ADMSTRDOCTYPE_CRUD).replace("{id}", id);
    return this.http.put(url, data, { headers: headers });
  }

  delete(id: string){

  }

}