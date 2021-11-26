import {Injectable } from '@angular/core';
import {LegalDocumentTypeModel} from '../models/legal-document-type';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {CacheAll } from '@core/lib/cache';
import {Constant} from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class LegalDocumentTypeService {
  mainApiUrl = environment.MAIN_API_URL;
  //auth
  token: string;
  userId: string;
  
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
  }

  getAllLegalDocumentTypes(sortBy: string, sortOrder: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(Constant.LEGALDOCTYPE_LIST).replace("{sortBy}", sortBy)
    .replace("{sortOrder}", sortOrder)
    .replace("{searchKey}", searchKey)
    return this.http.get(url, {headers: headers});
  }

  create(data: any) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.mainApiUrl.concat(Constant.LEGALDOCTYPE_CRUD).replace("/{id}", "");
    return this.http.post(url, data, { headers: headers });
  }

  update(data: any, id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.mainApiUrl.concat(Constant.LEGALDOCTYPE_CRUD).replace("{id}", id);
    return this.http.put(url, data, { headers: headers });
  }

  delete(id: string){

  }

}