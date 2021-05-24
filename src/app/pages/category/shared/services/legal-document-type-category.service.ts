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
  systemApiUrl = environment.MAIN_API_URL_LOCAL;
  //auth
  token: string;
  userId: string;
  
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
  }

  getAllLegalDocumentTypes() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.LEGALDOCTYPE_LIST);
    return this.http.get(url, {headers: headers});
  }

  searchAllLegalDocumentTypes(sortBy: string, sortOrder: string, searchKey: string) {
    const url = this.systemApiUrl.concat(Constant.LEGALDOCTYPE_SEARCH).replace("{sortBy}", sortBy)
                                                    .replace("{sortOrder}", sortOrder)
                                                    .replace("{searchKey}", searchKey)
    const headers = new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + this.token
    });

    return this.http.get(url, {headers: headers})
  }

  getLegalDocumentTypeDetail(id: string) {

  }

  updateLegalDocumentType(data: LegalDocumentTypeModel){

  }

  createLegalDocumentType(data: any){

  }

  delete(id: string){

  }

}