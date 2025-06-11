import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';

@Injectable({
  providedIn: 'root',
})
export class BusinessEntityService {
  itdApiUrl = environment.ITD_API_URL;
  token: string;

  constructor(private http: HttpClient, public translate: TranslateService) {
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
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    businessEntityId: string
  ) {
    const url = this.itdApiUrl
      .concat(Constant.BASE_ENT_LIST_PAGING)
      .replace('{page}', page ? '' + page : '')
      .replace('{pageSize}', pageSize ? '' + pageSize : '')
      .replace('{sort}', sortOrder)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .replace('{businessEntityId}', businessEntityId);
    return this.http.get(url);
  }

  //#endregion

  //#region BaseEnt

  getBaseEnt(id: string) {
    const url = this.itdApiUrl.concat(Constant.BASE_ENT_LIST_CRUD) + `/${id}`;
    return this.http.get(url);
  }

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
}
