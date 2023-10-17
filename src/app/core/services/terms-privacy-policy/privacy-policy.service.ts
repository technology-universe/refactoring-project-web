import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root',
})
export class PrivacyPolicyService {
  private readonly _SYSTEM_API_URL = environment.SYSTEM_API_URL;

  constructor(private _http: HttpClient) {}

  getList(sortBy: string, sortOrder: string, searchKey: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.PRIVACY_POLICY_GET_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);
    return this._http.get(url);
  }

  getListPaging(
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.PRIVACY_POLICY_GET_LIST_PAGING)
      .replace('{pageIndex}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);
    return this._http.get(url);
  }

  getById(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.PRIVACY_POLICY_CRUD)
      .replace('{id}', id);
    return this._http.get(url);
  }

  getNew() {
    const url = this._SYSTEM_API_URL.concat(Constant.PRIVACY_POLICY_GET_NEW);
    return this._http.get(url);
  }

  create(data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.PRIVACY_POLICY_CRUD)
      .replace('/{id}', '');
    return this._http.post(url, data);
  }

  update(id: string, data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.PRIVACY_POLICY_CRUD)
      .replace('{id}', id);
    return this._http.put(url, data);
  }

  delete(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.PRIVACY_POLICY_CRUD)
      .replace('{id}', id);
    return this._http.delete(url);
  }
}
