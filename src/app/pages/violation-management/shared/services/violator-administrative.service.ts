import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { BusiProcConstant } from '@core/constant/api-main/BusiProcConstant';
import { Router, UrlSerializer } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class ViolatorAdministrativeService {
  mainApiUrl = environment.MAIN_API_URL;
  systemApiUrl = environment.SYSTEM_API_URL;

  constructor(
    private http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  //#region ViolatorAdministrative

  getListPagingViolatorAdministrative(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(BusiProcConstant.LIST_PAGING_VIOLATOR_ADMINISTRATIVE)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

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

    return this.http.get(url);
  }

  getListViolatorAdministrative(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(BusiProcConstant.LIST_VIOLATOR_ADMINISTRATIVE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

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

    return this.http.get(url);
  }

  createViolatorAdministrative(data) {
    const url = this.mainApiUrl
      .concat(BusiProcConstant.CRUD_VIOLATOR_ADMINISTRATIVE)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateViolatorAdministrative(id: string, data) {
    const url = this.mainApiUrl
      .concat(BusiProcConstant.CRUD_VIOLATOR_ADMINISTRATIVE)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteViolatorAdministrative(id: string) {
    const url = this.mainApiUrl
      .concat(BusiProcConstant.CRUD_VIOLATOR_ADMINISTRATIVE)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion
}
