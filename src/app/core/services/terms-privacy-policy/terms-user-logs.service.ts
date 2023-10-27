import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root',
})
export class TermsUserLogsService {
  private readonly _SYSTEM_API_URL = environment.SYSTEM_API_URL;

  constructor(private _http: HttpClient) {}

  getList(
    userId: string,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    fromDate: string,
    toDate: string
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.TERMS_USER_LOGS_GET_LIST)
      .replace('{userId}', userId)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{fromDate}', fromDate)
      .replace('{toDate}', toDate);
    return this._http.get(url);
  }

  getListPaging(
    userId: string,
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    fromDate: string,
    toDate: string
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.TERMS_USER_LOGS_GET_LIST_PAGING)
      .replace('{userId}', userId)
      .replace('{pageIndex}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{fromDate}', fromDate)
      .replace('{toDate}', toDate);
    return this._http.get(url);
  }

  create(data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.TERMS_USER_LOGS_CRUD)
      .replace('/{id}', '');
    return this._http.post(url, data);
  }

  checkExist(userId: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.TERMS_USER_LOGS_EXIST)
      .replace('{id}', userId);
    return this._http.get(url);
  }

  checkExistNew(userId: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.TERMS_USER_LOGS_EXIST_NEW)
      .replace('{id}', userId);
    return this._http.get(url);
  }
}
