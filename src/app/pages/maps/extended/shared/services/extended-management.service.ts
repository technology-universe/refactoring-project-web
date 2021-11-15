import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { UpdateObjFieldModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class ExtendedManagementService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  token: string;
  
  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  //#region BaseEnt
  getAllBaseEnt(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.mainApiUrl.concat(LayerConstant.BASE_ENT_GET_LIST).replace("objClassCode={layer_code}&objClassSubCode={layer_subCode}&", "");
    return this.http.get(url, {headers: headers});
  }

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
  getListEnterprisesGroupCode(layerCode: string, layerSubCode: string, searchKey: string, code: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA_BY_GROUP_CODE)
                              .replace("{layer_code}", layerCode)
                              .replace("{code}", code)
                              .replace("{searchKey}", searchKey);
                              
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url, {headers: headers});
  }
  //#endregion

  //#region CRUD Extend Layer
  deleteData(layerCode: string, layerSubCode: string, id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_DELETE_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{data_id}", id);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.delete(url, {headers: headers});
  }
  getExtendLayerById(layerCode: string, layerSubCode: string, id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_DETAIL_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{data_id}", id);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url, {headers: headers});
  }
  getExtendLayerByCode(layerCode: string, layerSubCode: string, code: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA_BY_CODE)
                              .replace("{layer_code}", layerCode)
                              .replace("{code}", code);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url, {headers: headers});
  }
  ///#endregion
}
