import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ObjTypeModel, CriteriaModel, CreateObjTypeModel, UpdateObjTypeModel } from '../../shared/models/criteria-config.model';

@Injectable({
  providedIn: 'root'
})
export class CriteriaConfigService {
  //auth
  mainApiUrl = environment.MAIN_API_URL;
  reportApiUrl = environment.REPORT_API_URL;
  token: string;

  sampleObjType: ObjTypeModel = {
    id: "", 
    name: "", 
    objClass: "", 
    code: "", 
    createdAt: ""
  }

  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }

  getListObjTypeByCriteria(criteria: string, searchKey: string, sort: string, sortBy: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(Constant.OBJECT_TYPE_GET_LIST_BY_OBJ_CLASS)
                                .replace("{searchKey}", searchKey)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{objClass}", criteria);
    return this.http.get(url, {headers: headers});
  }

  getListObjTypeByUrl(url: string, searchKey: string, sort: string, sortBy: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    url = url.replace("{MainApiURL}/", this.mainApiUrl);
    url = url.concat("?searchKey=", searchKey).concat("&sortOrder=", sort).concat("&sortBy=", sortBy);
    return this.http.get(url, {headers: headers});
  }

  getListCriteriaByObjClass(objClass: string, objSubClass: string, searchKey: string, sort: string, sortBy: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let url = this.reportApiUrl.concat(Constant.OBJECT_TYPE_GET_CRITERIA_BY_OBJ_CLASS)
                                .replace("{searchKey}", searchKey)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{objClass}", objClass);
    if (objSubClass) url = url.replace("{objSubClass}", objSubClass);
    else url = url.replace("&classSubCode={objSubClass}", "");

    return this.http.get(url, {headers: headers});
  }

  getObjTypeDetail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.mainApiUrl.concat(Constant.OBJECT_TYPE_DETAIL).replace("{id}", id);
                                
    return this.http.get(url, {headers: headers});
  }

  createObjType(data: CreateObjTypeModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.mainApiUrl.concat(Constant.OBJECT_TYPE_CREATE);
                                
    return this.http.post(url, data, {headers: headers});
  }

  updateObjType(id: string, data: UpdateObjTypeModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.mainApiUrl.concat(Constant.OBJECT_TYPE_UPDATE).replace("{id}", id);
                                
    return this.http.put(url, data, {headers: headers});
  }

  deleteObjType(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.mainApiUrl.concat(Constant.OBJECT_TYPE_DELETE).replace("{id}", id);
                                
    return this.http.delete(url, {headers: headers});
  }
}
