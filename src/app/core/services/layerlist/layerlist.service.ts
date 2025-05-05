import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { UpdateObjFieldModel, LayerFieldsModel, CreateLayerGroupModel, CreateObjFieldModel, LayerListModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { Constant } from '@core/constant/api-system/Constant';
import { FSTConstant } from '@app/core/constant/api-fst/Constant';
import { Router, UrlSerializer } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class LayerListService {
  //auth
  dynamicApiUrl = environment.DYNAMIC_API_URL;
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  catApiUrl = environment.CAT_API_URL;
  surveyApiUrl = environment.SURVEY_API_URL;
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
    validateRegex: "",
    extra: ""
  }

  constructor(private http: HttpClient, private _router: Router, private _urlSerializer: UrlSerializer) { }

  getListByFuncCode(funcCode: string, sort: string, sortBy: string, searchKey: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST)
      .replace("{searchKey}", searchKey)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{funcCode}", funcCode)
      .replace("{type}", '')
      .replace('{tableStatus}', '');
    
    return this.http.get(url);
  }
  getListByFuncCodeV2(funcCode: string, sort: string, sortBy: string, searchKey: string, tableStatus:string) {
    const url = this.dynamicApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_DYNAMIC)
      .replace("{searchKey}", searchKey)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{funcCode}", funcCode)
      .replace("{status}",tableStatus);
    return this.http.get(url);
  }

  getList(searchKey: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA,FMITDAE");
    return this.http.get(url);
  }  

  getListFMITDA(searchKey: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA");
    return this.http.get(url);
  }

  getListDetail(layerId: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_DETAIL).replace("{layer_id}", layerId);
    return this.http.get(url);
  }

  getLayerFields(layerCode: string, layerSubCode: string) {
    if (!layerSubCode) layerSubCode = ""

    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS).replace("{layer_code}", layerCode)
      .replace("{layer_subCode}", layerSubCode);
    return this.http.get(url);
  }

  getLayerFieldsWithSearch(layerCode: string, layerSubCode: string, searchKey: string, queryParams?) {
    if (!layerSubCode) layerSubCode = ""

    let url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_WITH_SEARCH).replace("{layer_code}", layerCode)
      .replace("{layer_subCode}", layerSubCode)
      .replace("{searchKey}", searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(urlTreeSerialize.replace('/?', '&'));
    }

    return this.http.get(url);
  }

  getLayerFieldsByDataType(layerCode: string, layerSubCode: string, searchKey: string, dataType: string) {
    if (!layerSubCode) layerSubCode = ""

    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_BY_DATATYPE).replace("{layer_code}", layerCode)
      .replace("{layer_subCode}", layerSubCode)
      .replace("{searchKey}", searchKey)
      .replace("{dataType}", dataType);
    return this.http.get(url);
  }

  getLayerFieldsWithSearchV2(layerCode: string, layerSubCode: string, searchKey: string) {
    if (!layerSubCode) layerSubCode = ""

    const url = this.dynamicApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_WITH_SEARCH_V2).replace("{layer_code}", layerCode)
      .replace("{layer_subCode}", layerSubCode)
      .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }
  deleteLayerFieldV2(id: string, objClassCode: string) {
    const url = this.dynamicApiUrl.concat(LayerConstant.LAYER_DELETE_FIELDS_V2)
    .replace("{field_id}", id)
    .replace('{objClassCode}', objClassCode);
    return this.http.delete(url);
  }
  updateSharingLayerField(id: string, allowShare: boolean) {
    let data = {
      allowShare: allowShare ? 1 : 0
    }

    const url = this.systemApiUrl.concat(LayerConstant.LAYER_UPDATE_FIELDS).replace("{field_id}", id);
    return this.http.put(url, data);
  }

  getLayerFieldDetail(id: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_DETAILS).replace("{field_id}", id);
    return this.http.get(url);
  }

  updateLayerFieldName(id: string, data: UpdateObjFieldModel) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_UPDATE_FIELDS).replace("{field_id}", id);
    return this.http.put(url, data);
  }
  
  updateLayerFieldNameV2(id: string, data: UpdateObjFieldModel, objClassCode: string) {
    const url = this.dynamicApiUrl.concat(LayerConstant.LAYER_UPDATE_FIELDS_V2)
    .replace("{field_id}", id)
    .replace('{objClassCode}', objClassCode);
    return this.http.put(url, data);
  }

  createLayerFieldNameV2(data: CreateObjFieldModel, objClassCode: string) {
    const url = this.dynamicApiUrl.concat(LayerConstant.LAYER_CREATE_FIELDS_V2)
    .replace('{objClassCode}', objClassCode);
    return this.http.post(url, data);
  }
  
  updateShowTypeObjField(data) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_ALL_FIELDS);
    return this.http.put(url, data);
  }
  
  updateObjField(id: string, data) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_UPDATE_FIELDS).replace("{field_id}", id);
    return this.http.put(url, data);
  }

  getListFuncModule() {
    const url = this.systemApiUrl.concat(Constant.FUNC_MODULE_GET_LIST);
    return this.http.get(url);
  }

  updateFuncModule(id, data) {
    const url = this.systemApiUrl.concat(Constant.FUNC_MODULE_CRUD).replace("{id}", id);
    return this.http.put(url, data);
  }

  getObjClassByCodeAndSubCode(layerCode: string, layerSubCode: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_BY_CODE)
      .replace("{code}", layerCode);

    if (layerSubCode) url = url.replace("{subCode}", layerSubCode)
    else url = url.replace("&subCode={subCode}", "")

    return this.http.get(url);
  }

  //#region Group Layer
  getListByGroup(searchKey: string, funcCode: string = "FMITDA,FMITDAE") {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_BY_GROUP).replace("{searchKey}", searchKey).replace("{funcCode}", funcCode);
    return this.http.get(url);
  }

  getListGroupByFuncCode(searchKey: string, funcCode: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_BY_GROUP).replace("{searchKey}", searchKey).replace("{funcCode}", funcCode);
    return this.http.get(url);
  }

  createGroupLayer(data: CreateLayerGroupModel) {
    const url = this.catApiUrl.concat(LayerConstant.GROUP_LAYER_CRUD).replace("/{id}", "");
    return this.http.post(url, data);
  }

  updateGroupLayer(id: string, data: CreateLayerGroupModel) {
    const url = this.catApiUrl.concat(LayerConstant.GROUP_LAYER_CRUD).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteGroupLayer(id: string) {
    const url = this.catApiUrl.concat(LayerConstant.GROUP_LAYER_CRUD).replace("{id}", id);
    return this.http.delete(url);
  }

  addLayerToGroupLayer(groupCode: string, objClassId: string) {
    let data = {
      code: groupCode
    }
    const url = this.systemApiUrl.concat(LayerConstant.GROUP_LAYER_ADD_LAYER).replace("{id}", objClassId);

    return this.http.put(url, data);
  }

  updateLayer(id: string, data: LayerListModel){
    const url = this.systemApiUrl.concat(Constant.OBJECT_CLASS_UPDATE).replace("{id}", id);    
    return this.http.put(url, data);
  }

  //#endregion  
  //#region layer config
  getListShowByGroup(searchKey: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_CONFIG_LIST_BY_GROUP).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA");
    return this.http.get(url);
  }
  createStatusLayer(layer){
    
    const url = this.systemApiUrl.concat('objClass');
    return this.http.post(url, layer);
  }
  updateStatusLayer(layer){
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_UPDATE).replace('{layer_id}', layer.id);
    return this.http.put(url, layer);
  }
  getLayerById(id: string){
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_UPDATE).replace('{layer_id}', id);
    return this.http.get(url);
  }
  //#endregion
  //#region survey layer
  getListSurvey(layerCode: string) {
    let statusCodes = "1,2";
    let searchKey = ""
    const url = this.surveyApiUrl.concat(FSTConstant.LAYER_LIST_GET_SURVEY)
      .replace("{searchKey}", searchKey)
      .replace("{layer_code}", layerCode)
      .replace("{statusCodes}", statusCodes)
    return this.http.get(url);
  }

  getListSurveyor(surveyCode: string) {
    let searchKey = ""
    const url = this.surveyApiUrl.concat(FSTConstant.LAYER_LIST_GET_SURVEYOR)
      .replace("{searchKey}", searchKey)
      .replace("{surveyCode}", surveyCode)
    return this.http.get(url);
  }

  getListSurveyorPoint(pageIndex: number, surveyorId: string | undefined, surveyCode: string, layerCode: string, layerSubCode: string | undefined, searchKey: string, sortBy: string, sortOrder: string) {
    let url = this.surveyApiUrl.concat(FSTConstant.LAYER_PAGE_LIST_GET_SURVEYPOINT)
    let params = new HttpParams()
      .set('pageIndex', pageIndex.toString())
      .set('sortBy', sortBy)
      .set('sortOrder', sortOrder)
      .set('searchKey', searchKey)
      .set('surveyCode', surveyCode)
      .set('objClassCode', layerCode);
    if (layerSubCode) params = params.set('objClassSubCode', layerSubCode);
    if (surveyorId) params = params.set('surveyorId', surveyorId);
    return this.http.get(url, { params });
  }

  getListPointTracking(sortBy: string, sortOrder: string, searchKey: string, surveyCode: string, surveyorId: string) {
    let url = this.surveyApiUrl.concat(FSTConstant.LIST_POINT_TRACKING);
    let params = new HttpParams()
      .set('sortBy', sortBy)
      .set('sortOrder', sortOrder)
      .set('searchKey', searchKey)
      .set('surveyCode', surveyCode);
    if (surveyorId) params = params.set('surveyorId', surveyorId);
    return this.http.get(url, { params });
  }

  getListPointPlace(sortBy: string, sortOrder: string, searchKey: string, surveyCode: string) {
    let url = this.surveyApiUrl.concat(FSTConstant.LAYER_LIST_GET_SURVEYPOINT);
    let params = new HttpParams()
      .set('sortBy', sortBy)
      .set('sortOrder', sortOrder)
      .set('searchKey', searchKey)
      .set('surveyCode', surveyCode);
    // if (surveyorId) params = params.set('surveyorId', surveyorId);
    // if (objClassCode) params = params.set('objClassCode', objClassCode);
    // if (objClassSubCode) params = params.set('objClassSubCode', objClassSubCode);
    return this.http.get(url, { params });
  }

  getDetailSurveyPointByPlaceId(placeId: string) {
    const url = this.surveyApiUrl.concat(FSTConstant.LAYER_LIST_GET_DETAIL_POINT)
      .replace("{id}", placeId)
    return this.http.get(url);
  }

  /**
   * getListImageSurvey with sort
   */
  public getListImageSurvey(sortBy: string, sortOrder: string, placeId: string, imageTypeCode: string) {
    const url = this.surveyApiUrl.concat(FSTConstant.SURVEY_GET_LIST_IMAGE)
    .replace("{sortBy}", sortBy)
    .replace("{sortOrder}", sortOrder)
    .replace("{placeId}", placeId)
    .replace("{imageTypeCode}", imageTypeCode);

    return this.http.get(url);
  }

  /**
   * getListImageSurvey without sort
   */
  public getListImageSurveyWithoutSort(placeId: string, imageTypeCode: string) {
    const url = this.surveyApiUrl.concat(FSTConstant.SURVEY_GET_LIST_IMAGE_WITHOUT_SORT)
    .replace("{placeId}", placeId)
    .replace("{imageTypeCode}", imageTypeCode);

    return this.http.get(url);
  }
  //#endregion

  // #table
  public createTableObj(data:any){
    const url = this.dynamicApiUrl.concat(LayerConstant.LAYER_CREATE_TABLE_V2).concat('/generate');
    return this.http.post(url, data);
  }
  public standardizeTable(data:any){
    const url = this.dynamicApiUrl.concat(LayerConstant.OBJ_CLASS_V2_STANDARDIZE);
    return this.http.post(url, data);
  }
  // #endregion
}
