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
    let url = this.DRT_API_URL + 'logs';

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

    return this._http.get(url);
  }

  getActionLog(queryParams?: any) {
    let url = this.DRT_API_URL + 'logs/detail';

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

    return this._http.get(url);
  }

  getLogData(data) {
    let url =
      this.DRT_API_URL +
      `logs?objclass=${data.layer.code}&action=${data.filterData.action}&start=${data.filterData.fromDate}&end=${data.filterData.toDate}&sort=${data.filterData.type}`;
    return this._http.get(url);
  }
}
