import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { InspectionConstant } from '@app/core/constant/api-main/inspection.const';

@Injectable({
  providedIn: 'root'
})
export class ExtendedManagementService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  itdApiUrl = environment.ITD_API_URL;

  constructor(private http: HttpClient) { }
  getEnterprisePromotionRegistrationById(id: string){
    const url = this.itdApiUrl.concat(LayerConstant.ENTERPRISE_PROMOTION_REGISTRATION_GET_DETAIL_BY_ID).replace("{id}", id);

    return this.http.get(url);
  }

  //#region BaseEnt
  getAllBaseEnt(){
    let url = this.itdApiUrl.concat(LayerConstant.BASE_ENT_GET_LIST).replace("objClassCode={layer_code}&objClassSubCode={layer_subCode}&", "");
    return this.http.get(url);
  }

  getBaseEntSelectbox(){
    let url = this.itdApiUrl.concat(LayerConstant.BASE_ENT_GET_SELECTBOX);
    return this.http.get(url);
  }

  getListBaseEnt(layerCode: string, layerSubCode: string){
    let url = this.itdApiUrl.concat(LayerConstant.BASE_ENT_GET_LIST).replace("{layer_code}", layerCode);
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("&objClassSubCode={layer_subCode}", "");

    return this.http.get(url);
  }

  getListPagingBaseEnt(page: number, sort: string, sortBy: string, searchKey: string){
    const url = this.itdApiUrl.concat(LayerConstant.BASE_ENT_GET_LIST_PAGING)
                                  .replace("{page}", "" + page)
                                  .replace("{sort}", sort)
                                  .replace("{sortBy}", sortBy)
                                  .replace("{searchKey}", searchKey);

    return this.http.get(url);
  }

  getBaseEntById(id: string){
    const url = this.itdApiUrl.concat(LayerConstant.BASE_ENT_GET_DETAIL).replace("{id}", id);
    return this.http.get(url);
  }

  getBaseEntByCode(code: string){
    const url = this.itdApiUrl.concat(LayerConstant.BASE_ENT_GET_DETAIL_BY_BUSINESS_CODE).replace("{code}", code);
    return this.http.get(url);
  }

  getBaseEntByBusinessCode(businessCode: string){
    const url = this.itdApiUrl.concat(LayerConstant.BASE_ENT_GET_DETAIL_BY_BUSINESS_CODE).replace("{businessCode}", businessCode);

    return this.http.get(url);
  }
  //#endregion

  //#region Enterprises
  getListPagingEnterprises(layerCode: string, layerSubCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA)
                                        .replace("{layer_code}", layerCode)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);
    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }

  getListEnterprises(layerCode: string, layerSubCode: string, searchKey: string) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{searchKey}", searchKey);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }

  getListEnterprisesGroupCode(layerCode: string, layerSubCode: string, searchKey: string, code: string, urlParams: string = "") {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA_BY_GROUP_CODE)
                              .replace("{layer_code}", layerCode)
                              .replace("{code}", code)
                              .replace("{searchKey}", searchKey).concat(urlParams);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }
  //#endregion

  //#region CRUD Extend Layer
  deleteData(layerCode: string, layerSubCode: string, id: string){
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_DELETE_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{data_id}", id);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.delete(url);
  }

  getExtendLayerById(layerCode: string, layerSubCode: string, id: string){
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_DETAIL_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{data_id}", id);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }

  getExtendLayerByCode(layerCode: string, layerSubCode: string, code: string, sort: string, sortBy: string){
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA_BY_CODE)
      .replace("{layer_code}", layerCode)
      .replace("{code}", code)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }
  exportExcel(isDetail : boolean) {
    const url = this.itdApiUrl.concat(InspectionConstant.EXPORTEXCEL_INSPECTION_MANAGEMENT)
                                        .replace("{isDetail}", "" + isDetail);

    return this.http.get(url, { responseType: 'blob' } );
}
  ///#endregion
}
