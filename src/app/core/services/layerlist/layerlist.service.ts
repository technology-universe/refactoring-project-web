import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { LayerListModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';

@Injectable({
  providedIn: 'root'
})
export class LayerListService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL_LOCAL;
  token: string;

  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
 
  getLayerAttributes(layerCode: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA).replace("{layer_code}", layerCode).replace("{searchKey}", "");
    return this.http.get(url, {headers: headers});
  }

  getList(searchKey:string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  getListDetail(layerId: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_DETAIL).replace("{layer_id}", layerId);
    return this.http.get(url, {headers: headers});
  }

  getLayerFields(layerCode, layerSubCode){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    if (!layerSubCode) layerSubCode = ""
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS).replace("{layer_code}", layerCode).replace("{layer_subCode}", layerSubCode);
    return this.http.get(url, {headers: headers});
  }

  updateSharingLayerField(id: string, allowShare: boolean){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let data = {
      allowShare: allowShare ? 1 : 0
    }
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_UPDATE_FIELDS).replace("{field_id}", id);
    return this.http.put(url, data, {headers: headers});
  }
}
