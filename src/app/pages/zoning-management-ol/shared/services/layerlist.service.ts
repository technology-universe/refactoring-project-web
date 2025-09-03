import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
// import { Constant } from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
// import { LayerListModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root'
})
export class LayerListService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  token: string;

  constructor(private http: HttpClient, private _cookieService: CookieService) { 
    this.token = this._cookieService.get(CacheConst.USER_TOKEN);
  }

  getList(sortBy: string, sort: string, searchKey:string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST)
        .replace("{searchKey}", searchKey)
        .replace("{funcCode}", "FMITDP")
        .replace("{sortBy}", sortBy)
        .replace("{sort}", sort)
        .replace("{type}", '')
        .replace('{tableStatus}', '')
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
