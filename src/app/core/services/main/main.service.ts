import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class MainService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  token: string;

  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }

  //#region Object Class
  getListObjClass(funcCode: string, sort: string, sortBy: string, searchKey:string, hasPerm?: number){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST)
                                  .replace("{searchKey}", searchKey)
                                  .replace("{sort}", sort)
                                  .replace("{sortBy}", sortBy)
                                  .replace("{funcCode}", funcCode);
    if (typeof hasPerm == "number" && (hasPerm == 0 || hasPerm == 1))  url = url.concat("&hasPerms=" + hasPerm)
    return this.http.get(url, {headers: headers});
  }

  getDetailObjClass(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_DETAIL).replace("{layer_id}", id);
    return this.http.get(url, {headers: headers});
  }

  getObjClassByCodeAndSubCode(code: string, subCode: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_BY_CODE)
                              .replace("{code}", code);

    if (subCode) url = url.replace("{subCode}", subCode)
    else url = url.replace("&subCode={subCode}", "")
    
    return this.http.get(url, {headers: headers});
  }
  //#endregion

  //#region Object Field
  getListObjFields(code: string, subCode: string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    if (!subCode) subCode = ""
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_WITH_SEARCH).replace("{layer_code}", code)
                                                                        .replace("{layer_subCode}", subCode)
                                                                        .replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  getDetailObjField(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_DETAILS).replace("{field_id}", id);
    return this.http.get(url, {headers: headers});
  }

  //#endregion

  //#region Object Type

  //#endregion

  //#region Func Module
  getListFuncModule(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.FUNC_MODULE_GET_LIST);    
    return this.http.get(url, {headers: headers});
  }

  updateFuncModule(id, data) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.systemApiUrl.concat(Constant.FUNC_MODULE_CRUD).replace("{id}", id);    
    return this.http.put(url, data, {headers: headers});
  }
  //#endregion
}
