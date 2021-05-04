import {Injectable } from '@angular/core';
import {AdministrativeDocumentTypeModel} from '../models/administrative-document-type';
import {environment} from '@env/environment';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {CacheAll } from '@core/lib/cache';
import {Constant} from '@core/constant/api-main/Constant';

@Injectable({
  providedIn: 'root'
})
export class AdministrativeDocumentTypeService {
  systemApiUrl = environment.MAIN_API_URL_LOCAL;
  //auth
  token: string;
  userId: string;
  
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie("token");
    this.userId = CacheAll.getCookie("user_id");
  }

  getAllAdministrativeDocumentTypes() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.ADMINISTRATIVEDOCUMENTTYPE_LIST);
    return this.http.get(url, {headers: headers});
  }

  getAdministrativeDocumentTypeDetail(id: string) {

  }

  updateAdministrativeDocumentType(data: AdministrativeDocumentTypeModel){

  }

  createAdministrativeDocumentType(data: any){

  }

  delete(id: string){

  }

}