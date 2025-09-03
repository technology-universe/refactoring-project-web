import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { UpdateObjFieldModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { Constant } from '@core/constant/api-system/Constant';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root'
})
export class ExtendedManagementService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  token: string;
  
  constructor(private http: HttpClient, private _cookieService: CookieService) { 
    this.token = this._cookieService.get(CacheConst.USER_TOKEN);
  }
  //#region BaseEnt
  getListBaseEnt(layerCode: string, layerSubCode: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.mainApiUrl.concat(LayerConstant.BASE_ENT_GET_LIST).replace("{layer_code}", layerCode);
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("&objClassSubCode={layer_subCode}", "");

    return this.http.get(url, {headers: headers});
  }

  getListPagingBaseEnt(page: number, sort: string, sortBy: string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.BASE_ENT_GET_LIST_PAGING)
                                  .replace("{page}", "" + page)
                                  .replace("{sort}", sort)
                                  .replace("{sortBy}", sortBy)
                                  .replace("{searchKey}", searchKey);

    return this.http.get(url, {headers: headers});
  }

  getBaseEntById(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.BASE_ENT_GET_DETAIL).replace("{id}", id);
    return this.http.get(url, {headers: headers});
  }

  getBaseEntByCode(code: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.BASE_ENT_GET_DETAIL_BY_CODE).replace("{code}", code);
    return this.http.get(url, {headers: headers});
  }
  //#endregion

  //#region Enterprises
  
  getListPagingEnterprises(layerCode: string, layerSubCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA)
                                        .replace("{layer_code}", layerCode)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url, {headers: headers});
  }

  getListEnterprises(layerCode: string, layerSubCode: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{searchKey}", searchKey);
                              
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");
    
    return this.http.get(url, {headers: headers});
  }

  //#endregion
}
