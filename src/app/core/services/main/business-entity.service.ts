import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';
import { Router, UrlSerializer } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class BusinessEntityService {
  itdApiUrl = environment.ITD_API_URL;
  token: string;

  constructor(
    private http: HttpClient,
    public translate: TranslateService,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {
    this.token = CacheAll.getCache('token');
  }

  //#region BusinessEntity

  getList(sortBy: string, sortOrder: string, searchKey: string) {
    const url = this.itdApiUrl
      .concat(Constant.BUSINESS_ENTITY_LIST)
      .replace('{searchKey}', searchKey)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder);
    return this.http.get(url);
  }

  getById(id: string) {
    const url = this.itdApiUrl
      .concat(Constant.BUSINESS_ENTITY_GET_BY_ID)
      .replace('{id}', id);
    return this.http.get(url);
  }

  getListPaging(
    page: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string
  ) {
    const url = this.itdApiUrl
      .concat(Constant.BUSINESS_ENTITY_LIST_PAGING)
      .replace('{page}', '' + page)
      .replace('{sort}', sortOrder)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey);
    return this.http.get(url);
  }

  createBusinessEntity(data) {
    const url = this.itdApiUrl.concat(Constant.BUSINESS_ENTITY_LIST_CRUD);
    return this.http.post(url, data);
  }

  updateBusinessEntity(businessEntity_id: string, data) {
    const url =
      this.itdApiUrl.concat(Constant.BUSINESS_ENTITY_LIST_CRUD) +
      `/${businessEntity_id}`;
    return this.http.put(url, data);
  }

  deleteBusinessEntity(businessEntity_id: string) {
    const url =
      this.itdApiUrl.concat(Constant.BUSINESS_ENTITY_LIST_CRUD) +
      `/${businessEntity_id}`;
    return this.http.delete(url);
  }

  getBaseEntByIdBusinessEntityListPaging(
    page: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    businessEntityId: string
  ) {
    const url = this.itdApiUrl
      .concat(Constant.BASE_ENT_LIST_PAGING)
      .replace('{page}', '' + page)
      .replace('{sort}', sortOrder)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .replace('{businessEntityId}', businessEntityId);
    return this.http.get(url);
  }

  //#endregion

  //#region BaseEnt

  createBaseEnt(data) {
    const url = this.itdApiUrl.concat(Constant.BASE_ENT_LIST_CRUD);
    return this.http.post(url, data);
  }

  updateBaseEnt(id: string, data) {
    const url = this.itdApiUrl.concat(Constant.BASE_ENT_LIST_CRUD) + `/${id}`;
    return this.http.put(url, data);
  }

  deleteBaseEnt(id: string) {
    const url = this.itdApiUrl.concat(Constant.BASE_ENT_LIST_CRUD) + `/${id}`;
    return this.http.delete(url);
  }

  //#endregion

  //#region BaseEnt Exploitation

  getListPagingExploitation(
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    queryParams?: any
  ) {
    const url = this.itdApiUrl
      .concat(Constant.BASE_ENT_LIST_PAGING_EXPLOITATION)
      .replace('{page}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sort}', sortOrder)
      .replace('{sortBy}', sortBy);

    const finalUrl = this.addQueryParams(url, queryParams);

    return this.http.get(finalUrl);
  }

  updateBaseEntApproveExploitationDataByOperator(data: any) {
    const url = this.itdApiUrl.concat(
      Constant.BASE_ENT_LIST_CRUD_EXPLOITATION_BY_OPERATOR
    );
    return this.http.put(url, data);
  }

  updateBaseEntApproveExploitationData(data: any) {
    const url = this.itdApiUrl.concat(Constant.BASE_ENT_LIST_CRUD_EXPLOITATION);
    return this.http.put(url, data);
  }

  updateBaseEntApproveExploitationDataAll(data: any, queryParams?: any) {
    const url = this.itdApiUrl.concat(
      Constant.BASE_ENT_LIST_CRUD_EXPLOITATION_ALL
    );
    const finalUrl = this.addQueryParams(url, queryParams);
    return this.http.put(finalUrl, data);
  }

  //#endregion

  //#region BaseEnt DataVariation

  getListPagingDataVariation(
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    queryParams?: any
  ) {
    const url = this.itdApiUrl
      .concat(Constant.BASE_ENT_LIST_PAGING_DATA_VARIATION)
      .replace('{page}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sort}', sortOrder)
      .replace('{sortBy}', sortBy);

    const finalUrl = this.addQueryParams(url, queryParams);

    return this.http.get(finalUrl);
  }

  updateBaseEntApproveDataVariationDataByOperator(data: any) {
    const url = this.itdApiUrl.concat(
      Constant.BASE_ENT_LIST_CRUD_DATA_VARIATION_BY_OPERATOR
    );
    return this.http.put(url, data);
  }

  updateBaseEntApproveDataVariationByOperator(data: any) {
    const url = this.itdApiUrl.concat(
      Constant.BASE_ENT_LIST_CRUD_DATA_VARIATION_BY_OPERATOR
    );
    return this.http.put(url, data);
  }

  updateBaseEntApproveDataVariationAllByOperator(data: any, queryParams: any) {
    const url = this.itdApiUrl.concat(
      Constant.BASE_ENT_LIST_CRUD_DATA_VARIATION_ALL_BY_OPERATOR
    );
    const finalUrl = this.addQueryParams(url, queryParams);
    return this.http.put(finalUrl, data);
  }

  updateBaseEntApproveDataVariationData(data: any) {
    const url = this.itdApiUrl.concat(
      Constant.BASE_ENT_LIST_CRUD_DATA_VARIATION
    );
    return this.http.put(url, data);
  }

  updateBaseEntApproveDataVariationDataAll(data: any, queryParams?: any) {
    const url = this.itdApiUrl.concat(
      Constant.BASE_ENT_LIST_CRUD_DATA_VARIATION_ALL
    );
    const finalUrl = this.addQueryParams(url, queryParams);
    return this.http.put(finalUrl, data);
  }

  //#endregion

  addQueryParams(url: string, queryParams?: any) {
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
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }
    return url;
  }
}
