import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { TTL, CacheConst } from '@core/constant/AnyConstant';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { Constant } from '@app/core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class FieldsService {
  //this service use to init dictionary and dropdown for fields of Popup Component
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  itpApiUrl = environment.ITP_API_URL;
  catApiUrl = environment.CAT_API_URL;
  itdApiUrl = environment.ITD_API_URL;
  pbApiUrl = environment.PB_API_URL;
  dynamicApiUrl = environment.DYNAMIC_API_URL;
  hostNameOrigin = environment.HOST_NAME_ORIGIN;

  reportApiUrl = environment.REPORT_API_URL;
  dictionary: LayerFieldsModel[] = [];

  constructor(private http: HttpClient) { }

  getDictionaryForAllFields(){
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_ALL_FIELDS);
    return this.http.get(url);
  }

  generateDictionary(){
    this.getDictionaryForAllFields().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.dictionary = result.data as LayerFieldsModel[];
        CacheAll.addCache(CacheConst.DICTIONARY_FIELDS, JSON.stringify(this.dictionary), 3, TTL.DEVICEID);
      }
    });
  }

  initDictionary(){
    let dic = CacheAll.getCache(CacheConst.DICTIONARY_FIELDS, 3);
    if (dic) this.dictionary = JSON.parse(dic) as LayerFieldsModel[];
    if (this.dictionary.length == 0){
      this.generateDictionary()
    }
  }

  getFieldsDropdownData(code: string, parentId: string){
    let url = this.mainApiUrl.concat(LayerConstant.FIELDS_GET_DROPDOWN).replace('{code}', code);
    if (parentId) url = url.replace('{parent_id}', parentId);
    else url = url.replace('/{parent_id}', "");

    return this.http.get(url);
  }

  getSelectboxForPopupEditor(apiUrl: string){
    let url = apiUrl.replace('{MainApiURL}/', this.mainApiUrl)
    .replace('{SystemApiURL}/', this.systemApiUrl)
    .replace('{SysApiURL}/', this.systemApiUrl)
    .replace('{ReportApiURL}/', this.reportApiUrl)
    .replace('{CatApiURL}/', this.catApiUrl)
    .replace('{ItdApiURL}/', this.itdApiUrl)
    .replace('{ItpApiURL}/', this.itpApiUrl)
    .replace('{PbApiURL}/', this.pbApiUrl)
    .replace('{DynamicApiURL}/', this.dynamicApiUrl)
    .replace('{provinceCode}', environment.PROVINCE_CODE);

    try {
      return this.http.get(new URL(url).href);
    } catch (error) {
      return this.http.get(new URL(this.hostNameOrigin + '/' + url).href);
    }
  }

  getStatusOfReportTemplate(typeCode: string){
    let url = this.systemApiUrl.concat(Constant.GET_STATUS_BY_OBJCLASS).replace("{typeCode}", typeCode);
    return this.http.get(url);
  }
}
