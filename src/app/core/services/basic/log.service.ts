import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, UrlSerializer } from '@angular/router';
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root',
})
export class LogService {
  DRT_API_URL = environment.DRT_API_URL;

  constructor(
    private _http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  getListActionLog(queryParams?: any) {
    const url = this.addQueryParams(
      this.DRT_API_URL + 'auth/logs',
      queryParams
    );
    return this._http.get(url);
  }

  getActionLog(queryParams?: any) {
    const url = this.addQueryParams(
      this.DRT_API_URL + 'auth/logs/detail',
      queryParams
    );
    return this._http.get(url);
  }

  getLogData(queryParams?: any) {
    const url = this.addQueryParams(
      this.DRT_API_URL + 'auth/logs',
      queryParams
    );
    return this._http.get(url);
  }

  exportExcel(queryParams?: any) {
    const url = this.addQueryParams(
      this.DRT_API_URL + 'auth/logs/export',
      queryParams
    );
    return this._http.get(url, { responseType: 'blob' });
  }

  checkDepartmentPermission(data?: any) {
    const url = this.DRT_API_URL + 'auth/inspection/permission';
    return this._http.post(url, data);
  }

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
