import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { BusiProcConstant } from '@app/core/constant/api-main/BusiProcConstant';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';
import { Constant } from '@app/core/constant/api-map/Constant';
import { Constant as Constants } from '@core/constant/api-system/Constant';

import { CacheAll } from '@app/core/lib/cache';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { CookieService } from 'ngx-cookie-service';
// import {Constant} from 
@Injectable({
  providedIn: 'root'
})
export class SubtableService {
  token: string;

  constructor(private http: HttpClient,
    public translate: TranslateService,
    private _cookieService: CookieService
  ) {
    this.token = this._cookieService.get(CacheConst.USER_TOKEN);
  }
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  itdApiUrl = environment.ITD_API_URL;


  getList(searchKey: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA,FMITDE");
    return this.http.get(url);
  }
  public getListObjFieldsByCode(layerCode: string, layerSubCode: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS)
      .replace("{layer_code}", layerCode)
      .replace("{layer_subCode}", layerSubCode)

    return this.http.get(url);
  }


  getInfoLayerById(layer, id) {
    const url = `${this.itdApiUrl}${BusiProcConstant.GET_INFO_BY_BUSINESSCODE}`
      .replace('{code}', id)
      .replace('{layer}', layer);

    return this.http.get(url);
  }
  getListIndustrialCluster() {
    const url = `${this.itdApiUrl}${Constant.GET_ALL_INDUSTRIAL_CLUSTER}`
      .replace('{sortBy}', "")
      .replace('{sortOrder}', "")
      .replace('{searchKey}', "")

    return this.http.get(url);
  }
  getListIndustrialPark() {
    const url = `${this.itdApiUrl}${Constant.GET_ALL_INDUSTRIAL_PARK}`
      .replace('{sortBy}', "")
      .replace('{sortOrder}', "")
      .replace('{searchKey}', "")

    return this.http.get(url);
  }
  getListEnt(code) {
    const url = `${this.itdApiUrl}${Constant.GET_ENT_INDUSTRIAL_CLUSTER}`
      .replace('{code}', code)
    return this.http.get(url);
  }
  checkToken() {
    const url = this.systemApiUrl.concat(Constants.AUTH_TOKEN_VALIDATE);
    return this.http.get(url);
  }
  registerEnt(data) {
    const url = this.systemApiUrl.concat(Constants.REGISTER_ENT)
    return this.http.post(url, data);
  }
  updateEnt(id, data) {
    const url = this.systemApiUrl.concat(Constants.UPDATE_ENT).replace('{id}', id)
    return this.http.put(url, data);
  }
  getListObjFields(code: string, subCode: string, searchKey: string) {
    if (!subCode) subCode = ""
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_WITH_SEARCH).replace("{layer_code}", code)
      .replace("{layer_subCode}", subCode)
      .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }
  createEntReport(data, code, subCode) {
    if (subCode) {
      code = code + '/' + subCode
    }
    const url = `${this.itdApiUrl}${code}`
    return this.http.post(url, data);
  }
  getDataTableChild(code, subCode, businessCode, searchKey, parentCode) {
    let entCode = ''
    if (subCode) {
      code = code + '/' + subCode
    }
    if (parentCode) {
      entCode = parentCode + '/' + businessCode
    } else { entCode = businessCode; }
    const url = `${this.itdApiUrl}${code}/byCode/${entCode}?searchKey=${searchKey}`
    return this.http.get(url);
  }
  // getDetailObjField(id: string){
  //   const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_DETAILS).replace("{field_id}", id);
  //   return this.http.get(url);
  // }
}
