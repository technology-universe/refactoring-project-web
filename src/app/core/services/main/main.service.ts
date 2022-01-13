import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { Constant as MainConst } from '@core/constant/api-main/Constant';
import { Constant as SystemConst } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class MainService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;

  constructor(private http: HttpClient) { }

  //#region Object Class
  getListObjClass(funcCode: string, sort: string, sortBy: string, searchKey:string, hasPerm?: number){    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST)
                                  .replace("{searchKey}", searchKey)
                                  .replace("{sort}", sort)
                                  .replace("{sortBy}", sortBy)
                                  .replace("{funcCode}", funcCode);
    if (typeof hasPerm == "number" && (hasPerm == 0 || hasPerm == 1)) url = url.concat("&hasPerms=" + hasPerm);

    return this.http.get(url);
  }

  getDetailObjClass(id: string){
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_DETAIL).replace("{layer_id}", id);
    return this.http.get(url);
  }

  getObjClassByCodeAndSubCode(code: string, subCode: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_BY_CODE)
                              .replace("{code}", code);

    if (subCode) url = url.replace("{subCode}", subCode)
    else url = url.replace("&subCode={subCode}", "")
    
    return this.http.get(url);
  }
  //#endregion

  //#region Object Field
  getListObjFields(code: string, subCode: string, searchKey: string){
    if (!subCode) subCode = ""
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_WITH_SEARCH).replace("{layer_code}", code)
                                                                        .replace("{layer_subCode}", subCode)
                                                                        .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getDetailObjField(id: string){
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_DETAILS).replace("{field_id}", id);
    return this.http.get(url);
  }

  //#endregion

  //#region Object Type
  getListObjTypes(searchKey: string){
    const url = this.mainApiUrl.concat(LayerConstant.OBJ_TYPE_GET_LIST)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getListObjTypesByObjClass(objClassCode: string, searchKey: string){
    const url = this.mainApiUrl.concat(LayerConstant.OBJ_TYPE_GET_LIST_BY_OBJ_CLASSS)
                                .replace("{objClass}", objClassCode)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getListPagingObjTypes(page: number, sort: string, sortBy:string, searchKey: string){
    const url = this.mainApiUrl.concat(LayerConstant.OBJ_TYPE_GET_LIST_PAGING)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }
  //#endregion

  //#region Func Module
  getListFuncModule(){
    const url = this.systemApiUrl.concat(SystemConst.FUNC_MODULE_GET_LIST);    
    return this.http.get(url);
  }

  updateFuncModule(id, data) {
    const url = this.systemApiUrl.concat(SystemConst.FUNC_MODULE_CRUD).replace("{id}", id);    
    return this.http.put(url, data);
  }
  //#endregion

  //#region Economic Sectors
  getListEconomicSectors(sortBy: string, sortOrder: string, searchKey: string, level: string) {
    const url = this.mainApiUrl.concat(MainConst.EC_GET_LIST_BY_LEVEL).replace("{sortBy}", sortBy)
                                                .replace("{sortOrder}", sortOrder)
                                                .replace("{searchKey}", searchKey)
                                                .replace("{level}", level);
    return this.http.get(url);
  }

  getListEconomicSectorChilds(sortBy: string, sortOrder: string, searchKey: string, parentId: string) {
    const url = this.mainApiUrl.concat(MainConst.EC_GET_CHILDREN).replace("{sortBy}", sortBy)
                                                .replace("{sortOrder}", sortOrder)
                                                .replace("{searchKey}", searchKey)
                                                .replace("{parentId}", parentId);
    return this.http.get(url);
  }

  getListByApiUrl(apiUrl: string){    
    let url = apiUrl.replace('{MainApiURL}/', this.mainApiUrl).replace('{SystemApiURL}/', this.systemApiUrl);
    return this.http.get(url);
  }
  //#endregion
}
