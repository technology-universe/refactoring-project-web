import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { UpdateObjFieldModel, LayerFieldsModel, CreateLayerGroupModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class LayerListService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  token: string;
  sampleLayerField: LayerFieldsModel = {
    allowShare: 0,
    code: "",
    createdAt: "",
    dataType: "",
    id: "",
    name: "",
    nameEn: "",
    objClassCode: "",
    objClassSubCode: "",
    apiURL: "",
    componentUI: "",
    seqNum: 0,
    required: 0,
    parentCode: "",
    parentCondition: "",
    preventEdit: 0,
    minSize: 0,
    maxSize: 0,
    minValue: "",
    maxValue: "",
    validateRegex: ""
  }

  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }

  getListByFuncCode(funcCode: string, sort: string, sortBy: string, searchKey:string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST)
                                  .replace("{searchKey}", searchKey)
                                  .replace("{sort}", sort)
                                  .replace("{sortBy}", sortBy)
                                  .replace("{funcCode}", funcCode);
    return this.http.get(url, {headers: headers});
  }

  getList(searchKey:string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA");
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
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS).replace("{layer_code}", layerCode)
                                                                        .replace("{layer_subCode}", layerSubCode);
    return this.http.get(url, {headers: headers});
  }

  getLayerFieldsWithSearch(layerCode, layerSubCode, searchKey){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    if (!layerSubCode) layerSubCode = ""
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_WITH_SEARCH).replace("{layer_code}", layerCode)
                                                                        .replace("{layer_subCode}", layerSubCode)
                                                                        .replace("{searchKey}", searchKey);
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

  getLayerFieldDetail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_DETAILS).replace("{field_id}", id);
    return this.http.get(url, {headers: headers});
  }

  updateLayerFieldName(id: string, data: UpdateObjFieldModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_UPDATE_FIELDS).replace("{field_id}", id);
    return this.http.put(url, data, {headers: headers});
  }

  updateObjField(id: string, data){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_UPDATE_FIELDS).replace("{field_id}", id);
    return this.http.put(url, data, {headers: headers});
  }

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

  getObjClassByCodeAndSubCode(layerCode: string, layerSubCode: string) {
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

  //#region Group Layer
  getListByGroup(searchKey:string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_BY_GROUP).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA");
    return this.http.get(url, {headers: headers});
  }

  createGroupLayer(data: CreateLayerGroupModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.GROUP_LAYER_CRUD).replace("/{id}", "");
    return this.http.post(url, data, {headers: headers});
  }

  updateGroupLayer(id: string, data: CreateLayerGroupModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.GROUP_LAYER_CRUD).replace("{id}", id);
    return this.http.put(url, data, {headers: headers});
  }

  deleteGroupLayer(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.mainApiUrl.concat(LayerConstant.GROUP_LAYER_CRUD).replace("{id}", id);
    return this.http.delete(url, {headers: headers});
  }

  addLayerToGroupLayer(groupCode: string, objClassId: string){
    let data = {
      code: groupCode
    }
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(LayerConstant.GROUP_LAYER_ADD_LAYER).replace("{id}", objClassId);
    return this.http.put(url, data, {headers: headers});
  }
  //#endregion
}
