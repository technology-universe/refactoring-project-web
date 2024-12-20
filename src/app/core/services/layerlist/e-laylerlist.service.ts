import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Router, UrlSerializer } from '@angular/router';
import { E_MAP_CONSTANT } from '@app/core/constant/api-map/e-map.constant';
import { ApiReturnModel } from '@app/shared/models/global.model';

@Injectable({
  providedIn: 'root',
})
export class ELayerListService {
  itdApiUrl = environment.ITD_API_URL;

  constructor(
    private http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  loadPhaseList(sortBy?, sortOrder?, queryParams?) {
    const url = this.itdApiUrl.concat(E_MAP_CONSTANT.PHASE);
    const fullUrl = this.setQueryParams(url, {
      sortBy,
      sortOrder,
      ...queryParams,
    });
    return this.http.get<ApiReturnModel>(fullUrl);
  }

  loadPhaseListPaging(pageIndex, pageSize, sortBy?, sortOrder?, queryParams?) {
    const url = [
      this.itdApiUrl.concat(E_MAP_CONSTANT.PHASE),
      'listpaging',
    ].join('/');
    const fullUrl = this.setQueryParams(url, {
      pageIndex,
      pageSize,
      sortBy,
      sortOrder,
      ...queryParams,
    });
    return this.http.get<ApiReturnModel>(fullUrl);
  }

  getById(id) {
    const url = [this.itdApiUrl.concat(E_MAP_CONSTANT.PHASE), id].join('/');
    return this.http.get<ApiReturnModel>(url);
  }

  create(data) {
    const url = this.itdApiUrl.concat(E_MAP_CONSTANT.PHASE);
    return this.http.post<ApiReturnModel>(url, data);
  }

  update(id, data) {
    const url = [this.itdApiUrl.concat(E_MAP_CONSTANT.PHASE), id].join('/');
    return this.http.put<ApiReturnModel>(url, data);
  }

  delete(id) {
    const url = [this.itdApiUrl.concat(E_MAP_CONSTANT.PHASE), id].join('/');
    return this.http.delete<ApiReturnModel>(url);
  }

  setQueryParams(url, queryParams) {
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
      const newUrl = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
      return newUrl;
    }
    return url;
  }
}
