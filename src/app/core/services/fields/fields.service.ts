import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { TTL, CacheConst } from '@core/constant/AnyConstant';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { ApiReturnModel } from '@shared/models/global.model';

@Injectable({
  providedIn: 'root'
})
export class FieldsService {
  //this service use to init dictionary and dropdown for fields of Popup Component
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  token: string;
  dictionary: LayerFieldsModel[] = [];

  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }

  getDictionaryForAllFields(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_ALL_FIELDS);
    return this.http.get(url, {headers: headers});
  }

  generateDictionary(){
    try {
      this.getDictionaryForAllFields().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dictionary = result.data as LayerFieldsModel[];
          CacheAll.addCache(CacheConst.DICTIONARY_FIELDS, JSON.stringify(this.dictionary), 3, TTL.DEVICEID);
        } else {
          console.error(result.message);
        }
      }, error => {
        console.error(error.statusText);
      })
    } catch (error) {
      console.error(error.statusText);
    }
  }

  initDictionary(){
    let dic = CacheAll.getCache(CacheConst.DICTIONARY_FIELDS, 3);
    if (dic) this.dictionary = JSON.parse(dic) as LayerFieldsModel[];
    if (this.dictionary.length == 0){
      this.generateDictionary()
    } 
  }

  getFieldsDropdownData(code: string, parentId: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.mainApiUrl.concat(LayerConstant.FIELDS_GET_DROPDOWN).replace('{code}', code);
    if (parentId) url = url.replace('{parent_id}', parentId);
    else url = url.replace('/{parent_id}', "");

    return this.http.get(url, {headers: headers});
  }

  getSelectboxForPopupEditor(apiUrl: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = apiUrl.replace('{MainApiURL}/', this.mainApiUrl).replace('{SystemApiURL}/', this.systemApiUrl);
    return this.http.get(url, {headers: headers});
  }
}