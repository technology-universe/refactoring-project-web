import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { Constant } from '@app/core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class ExtendedDataService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  catApiUrl = environment.CAT_API_URL;
  itdApiUrl = environment.ITD_API_URL;
  
  constructor(private http: HttpClient) { }

  public getExtendedObjClassByCode(layerCode: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_BY_CODE)
                              .replace("{code}", layerCode)
                              .replace("&subCode={subCode}", "")
    
    return this.http.get(url);
  }

  public getObjClassByCodeAndSubCode(layerCode: string, layerSubCode: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_LIST_BY_CODE)
                              .replace("{code}", layerCode);

    if (layerSubCode) url = url.replace("{subCode}", layerSubCode)
    else url = url.replace("&subCode={subCode}", "")
    
    return this.http.get(url);
  }

  public getListObjFieldsByCode(layerCode: string) {    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS)
                              .replace("{layer_code}", layerCode)
                              .replace("&objClassSubCode={layer_subCode}", "")
    
    return this.http.get(url);
  }

  public getListObjFieldsOfCode(layerCode: string) {    
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS_OF_CODE)
                              .replace("{layer_code}", layerCode);
    
    return this.http.get(url);
  }

  public getList(layerCode: string, searchKey: string) {
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("/{layer_subCode}", "")
                              .replace("{searchKey}", searchKey);
    
    return this.http.get(url);
  }

  public getListPaging(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string, queryParams: {[key: string]: any} = null) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA)
                                        .replace("{layer_code}", layerCode)
                                        .replace("/{layer_subCode}", "")
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    
    if (queryParams) {
      const queryParamsString = Object.entries(queryParams).map(([k,v]) => `${k}=${v}`).join('&');
      url += '&' + queryParamsString;
    }                                    
    return this.http.get(url);
  }
  public getListPagingSysCatParam(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA)
                                        .replace("{layer_code}", layerCode)
                                        .replace("/{layer_subCode}", "")
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey)

    return this.http.get(url);
  }
  public getListPagingSysParam(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string, groupByField: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA_SYS_PARAM)
                                        .replace("{layer_code}", layerCode)
                                        .replace("/{layer_subCode}", "")
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey)
                                        .replace("{groupByField}", groupByField);    

    return this.http.get(url);
  }
  public getListSysParam(layerCode: string, groupByField: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA_SYS_PARAM)
                                        .replace("{layer_code}", layerCode)
                                        .replace("/{layer_subCode}", "")
                                        .replace("{groupByField}", groupByField);    
    return this.http.get(url);
  }

  public getListByQueryParams(layerCode: string, searchKey: string, queryParams: {[key: string]: any} = null) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA)
                                        .replace("{layer_code}", layerCode)
                                        .replace("/{layer_subCode}", "")
                                        .replace("{searchKey}", searchKey);
    if (queryParams) {
      const queryParamsString = Object.entries(queryParams).map(([k,v]) => `${k}=${v}`).join('&');
      url += '&' + queryParamsString;
    }

    return this.http.get(url);
  }

  public getListPagingByQueryParams(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string, queryParams: {[key: string]: any} = null) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA)
                                        .replace("{layer_code}", layerCode)
                                        .replace("/{layer_subCode}", "")
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);
    if (queryParams) {
      const queryParamsString = Object.entries(queryParams).map(([k,v]) => `${k}=${v}`).join('&');
      url += '&' + queryParamsString;
    }

    return this.http.get(url);
  }

  public getListPagingByCode(layerCode: string, code: string, page: number, sort: string, sortBy: string, searchKey: string) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA_BY_CODE)
                                        .replace("{layer_code}", layerCode)
                                        .replace("/{layer_subCode}", "")
                                        .replace("{code}", code)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey);    

    return this.http.get(url);
  }

  public getDetailById(layerCode: string, id: string) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_DETAIL_DATA)
                             .replace("{layer_code}", layerCode)
                             .replace("/{layer_subCode}", "")
                             .replace("{data_id}", id);
                             
    
    return this.http.get(url);
  }
  public getDetailByIdSysParam(layerCode: string, id: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_DETAIL_DATA)
                             .replace("{layer_code}", layerCode)
                             .replace("/{layer_subCode}", "")
                             .replace("{data_id}", id);
                             
    
    return this.http.get(url);
  }

  public createData(layerCode: string, data) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_CREATE_DATA)
                              .replace("{layer_code}", layerCode)                             
                              .replace("/{layer_subCode}", "");

    return this.http.post(url, data);
  }

  public updateData(layerCode: string, id: string, data) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_UPDATE_DATA)
                            .replace("{layer_code}", layerCode)
                            .replace("{data_id}", id)
                            .replace("/{layer_subCode}", "");

    return this.http.put(url, data);
  }

  public deleteData(layerCode: string, id: string) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_DELETE_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{data_id}", id)
                              .replace("/{layer_subCode}", "");

    return this.http.delete(url);
  }

  public createDataSysParam(layerCode: string, data) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_CREATE_DATA)
                              .replace("{layer_code}", layerCode)                             
                              .replace("/{layer_subCode}", "");

    return this.http.post(url, data);
  }

  public updateDataSysParam(layerCode: string, id: string, data) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_UPDATE_DATA)
                            .replace("{layer_code}", layerCode)
                            .replace("{data_id}", id)
                            .replace("/{layer_subCode}", "");

    return this.http.put(url, data);
  }

  public deleteDataSysParam(layerCode: string, id: string) {
    let url = this.systemApiUrl.concat(LayerConstant.LAYER_DELETE_DATA)
                              .replace("{layer_code}", layerCode)
                              .replace("{data_id}", id)
                              .replace("/{layer_subCode}", "");

    return this.http.delete(url);
  }

  public getListLinkDataByCode(linkCode: string, code: string, sort?: string, sortBy?: string) {
    let url = this.itdApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA_BY_CODE)
                              .replace("{layer_code}", linkCode)
                              .replace("/{layer_subCode}", "")
                              .replace("{code}", code);
    if (sort) url = url.concat("&sortOrder=" + sort);
    if (sortBy) url = url.concat("&sortBy=" + sortBy);
    
    return this.http.get(url);
  }

  //#region Enterprise DPI
  public getListPagingEntDPI(page: number, sort: string, sortBy: string, searchKey: string, 
                            minCharterCapital: number, maxCharterCapital: number,
                            typeCode: string, nationalityCode: string, mainSectorCode: string, supportIndustryId: string,
                            group1: string, group2: string) {
    let url = this.itdApiUrl.concat(LayerConstant.ENTERPRISE_DPI_LIST_PAGING)
                                        .replace("{page}", "" + page)
                                        .replace("{sort}", sort)
                                        .replace("{sortBy}", sortBy)
                                        .replace("{searchKey}", searchKey)
                                        .replace("{minCharterCapital}", minCharterCapital + "")
                                        .replace("{maxCharterCapital}", maxCharterCapital + "")
                                        .replace("{typeCode}", typeCode)
                                        .replace("{nationalityCode}", nationalityCode)
                                        .replace("{mainSectorCode}", mainSectorCode)
                                        .replace("{supportIndustryId}", supportIndustryId)
                                        .replace("{group1}", group1)
                                        .replace("{group2}", group2);    

    return this.http.get(url);
  }

  public exportExcelEntDPI(searchKey: string, 
    minCharterCapital: number, maxCharterCapital: number,
    typeCode: string, nationalityCode: string, mainSectorCode: string, supportIndustryId: string,
    group1: string, group2: string) {
    let url = this.itdApiUrl.concat(LayerConstant.ENTERPRISE_DPI_EXPORT_EXCEL)
                    .replace("{searchKey}", searchKey)
                    .replace("{minCharterCapital}", minCharterCapital + "")
                    .replace("{maxCharterCapital}", maxCharterCapital + "")
                    .replace("{typeCode}", typeCode)
                    .replace("{nationalityCode}", nationalityCode)
                    .replace("{mainSectorCode}", mainSectorCode)
                    .replace("{supportIndustryId}", supportIndustryId)
                    .replace("{group1}", group1)
                    .replace("{group2}", group2);    

    return this.http.get(url, {responseType: 'blob'});
  }

  public autoGroupingForEnterpriseDpi() {
    let url = this.itdApiUrl.concat(LayerConstant.ENTERPRISE_DPI_AUTO_GROUPING);
    return this.http.get(url);
  }
  //#endregion  

  //#region Level Certification   

  getListObjTypeByCriteria(criteria: string, searchKey: string, sort: string, sortBy: string){    
    const url = this.catApiUrl.concat(Constant.OBJECT_TYPE_GET_LIST_BY_OBJ_CLASS)
                                .replace("{searchKey}", searchKey)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{objClass}", criteria);
    return this.http.get(url);
  } 

  getListLevelCertification(sortBy: string, sortOrder: string, extendUrl: string) {
    const url = this.itdApiUrl.concat(LayerConstant.LEVEL_CERTIFICATION_GET_LIST)
        .replace("{sortBy}", sortBy)
        .replace("{sortOrder}", sortOrder).concat(extendUrl);
    return this.http.get(url);
  }

  getListPagingLevelCertification(page: number, pageSize: number, sort: string, sortBy: string, searchKey: string, year: string, extendUrl: string) {
      const url = this.itdApiUrl.concat(LayerConstant.LEVEL_CERTIFICATION_GET_LIST_PAGING)
          .replace("{page}", "" + page)
          .replace("{pageSize}", "" + pageSize)
          .replace("{sort}", sort)
          .replace("{sortBy}", sortBy)
          .replace("{searchKey}", searchKey)
          .replace("{year}", year).concat(extendUrl);
      return this.http.get(url);
  }

  createLevelCertification(data: any) {
      const url = this.itdApiUrl.concat(LayerConstant.LEVEL_CERTIFICATION_CRUD)
          .replace("/{id}", "");
      return this.http.post(url, data);
  }

  readLevelCertification(id: string) {
      const url = this.itdApiUrl.concat(LayerConstant.LEVEL_CERTIFICATION_CRUD)
          .replace("{id}", id);
      return this.http.get(url);
  }

  updateLevelCertification(id: string, data: any) {
      const url = this.itdApiUrl.concat(LayerConstant.LEVEL_CERTIFICATION_CRUD)
          .replace("{id}", id);
      return this.http.put(url, data);
  }

  deleteLevelCertification(id: string) {
      const url = this.itdApiUrl.concat(LayerConstant.LEVEL_CERTIFICATION_CRUD)
          .replace("{id}", id);
      return this.http.delete(url);
  }

  //#endregion
  //#region Industrial Cluster Ent
  
  public getIndClusEntByCode(code:string,searchkey:string, sortBy:string = 'createdAt',sortOrder:string = 'desc') {
    let url = this.itdApiUrl.concat(LayerConstant.INDUSTRIAL_CLUSTER_ENT_GET_LIST_BY_CODE)
                              .replace("{code}", code)
                              .replace("{searchKey}",searchkey)
    return this.http.get(url);
  }
  public getPagingIndClusEnt(searchkey:string, sortBy:string = 'createdAt',sortOrder:string = 'desc',page:string = '1', pageSize:string = '10') {
    let url = this.itdApiUrl.concat(LayerConstant.INDUSTRIAL_CLUSTER_ENT_GET_LIST_PAGING)
                              .replace("{page}", "" + page)
                              .replace("{pageSize}", "" + pageSize)
                              .replace("{sortBy}", sortBy)
                              .replace("{sortOrder}",sortOrder)
                              .replace("{searchKey}",searchkey)
    return this.http.get(url);
  }
  public getAllIndClusEnt(searchkey:string, sortBy:string = 'createdAt',sortOrder:string = 'desc') {
    let url = this.itdApiUrl.concat(LayerConstant.INDUSTRIAL_CLUSTER_ENT_GET_LIST)
                              .replace("{sortBy}", sortBy)
                              .replace("{sortOrder}",sortOrder)
                              .replace("{searchKey}",searchkey)
    return this.http.get(url);
  }
  // public getDetailById(layerCode: string, id: string) {
  //   let url = this.itdApiUrl.concat(LayerConstant.LAYER_DETAIL_DATA)
  //                            .replace("{layer_code}", layerCode)
  //                            .replace("/{layer_subCode}", "")
  //                            .replace("{data_id}", id);
                             
    
  //   return this.http.get(url);
  // }

  // public createData(layerCode: string, data) {
  //   let url = this.itdApiUrl.concat(LayerConstant.LAYER_CREATE_DATA)
  //                             .replace("{layer_code}", layerCode)                             
  //                             .replace("/{layer_subCode}", "");

  //   return this.http.post(url, data);
  // }

  // public updateData(layerCode: string, id: string, data) {
  //   let url = this.itdApiUrl.concat(LayerConstant.LAYER_UPDATE_DATA)
  //                           .replace("{layer_code}", layerCode)
  //                           .replace("{data_id}", id)
  //                           .replace("/{layer_subCode}", "");

  //   return this.http.put(url, data);
  // }

  // public deleteData(layerCode: string, id: string) {
  //   let url = this.itdApiUrl.concat(LayerConstant.LAYER_DELETE_DATA)
  //                             .replace("{layer_code}", layerCode)
  //                             .replace("{data_id}", id)
  //                             .replace("/{layer_subCode}", "");

  //   return this.http.delete(url);
  // }

  //#endregion
  
}
