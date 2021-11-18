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
export class ExtendedDataService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  token: string;
  
  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }

  public getExtendedObjClassByCode(layerCode: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_BY_CODE)
                              .replace("{code}", layerCode)
                              .replace("&subCode={subCode}", "")
    
    return this.http.get(url, {headers: headers});
  }

  public getObjClassByCodeAndSubCode(layerCode: string, layerSubCode: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_BY_CODE)
                              .replace("{code}", layerCode);

    if (layerSubCode) url = url.replace("{subCode}", layerSubCode)
    else url = url.replace("&subCode={subCode}", "")
    
    return this.http.get(url, {headers: headers});
  }

  public getListObjFieldsByCode(layerCode: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS)
                              .replace("{layer_code}", layerCode)
                              .replace("&objClassSubCode={layer_subCode}", "")
    
    return this.http.get(url, {headers: headers});
  }

  public getList(layerCode: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("/{layer_subCode}", "")
                              .replace("{searchKey}", searchKey);
    
    return this.http.get(url, {headers: headers});
  }

  public getListPaging(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA)
                                        .replace("{layer_code}", layerCode)
                                        .replace("/{layer_subCode}", "")
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    

    return this.http.get(url, {headers: headers});
  }

  public getDetailById(layerCode: string, id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_DETAIL_DATA)
                             .replace("{layer_code}", layerCode)
                             .replace("/{layer_subCode}", "")
                             .replace("{data_id}", id);
                             
    
    return this.http.get(url, {headers: headers});
  }

  public createData(layerCode: string, data) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
      
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_CREATE_DATA)
                              .replace("{layer_code}", layerCode)                             
                              .replace("/{layer_subCode}", "");

    return this.http.post(url, data, {headers: headers});
  }

  public updateData(layerCode: string, id: string, data) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
      
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_UPDATE_DATA)
                            .replace("{layer_code}", layerCode)
                            .replace("{data_id}", id)
                            .replace("/{layer_subCode}", "");

    return this.http.put(url, data, {headers: headers});
  }

  public deleteData(layerCode: string, id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
      
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_DELETE_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{data_id}", id)
                              .replace("/{layer_subCode}", "");

    return this.http.delete(url, {headers: headers});
  }

  public getListLinkDataByCode(linkCode: string, code: string, sort?: string, sortBy?: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA_BY_CODE)
                              .replace("{layer_code}", linkCode)
                              .replace("/{layer_subCode}", "")
                              .replace("{code}", code);
    if (sort) url = url.concat("&sortOrder=" + sort);
    if (sortBy) url = url.concat("&sortBy=" + sortBy);
    
    return this.http.get(url, {headers: headers});
  }

  public autoGroupingForEnterpriseDpi() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.mainApiUrl.concat(LayerConstant.ENTERPRISE_DPI_AUTO_GROUPING);
    
    return this.http.get(url, {headers: headers});
  }
}
