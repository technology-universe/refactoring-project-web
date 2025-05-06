import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { Router, UrlSerializer } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class ParamService {
  systemApiUrl = environment.SYSTEM_API_URL;

  constructor(
    private http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  public getListPagingSysCatParam(
    layerCode: string,
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string
  ) {
    let url = this.systemApiUrl
      .concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA)
      .replace('{layer_code}', layerCode)
      .replace('/{layer_subCode}', '')
      .replace('{page}', '' + page)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey);

    return this.http.get(url);
  }

  public getListPagingSysParam(
    layerCode: string,
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    groupByField: string
  ) {
    let url = this.systemApiUrl
      .concat(LayerConstant.LAYER_GET_LIST_PAGING_DATA_SYS_PARAM)
      .replace('{layer_code}', layerCode)
      .replace('/{layer_subCode}', '')
      .replace('{page}', '' + page)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .replace('{groupByField}', groupByField);

    return this.http.get(url);
  }

  public getListSysParam(layerCode: string, groupByField: string) {
    let url = this.systemApiUrl
      .concat(LayerConstant.LAYER_GET_LIST_DATA_SYS_PARAM)
      .replace('{layer_code}', layerCode)
      .replace('/{layer_subCode}', '')
      .replace('{groupByField}', groupByField);
    return this.http.get(url);
  }

  public getByCondition(queryParams?: { [param: string]: string | string[] }) {
    const url = this.addQueryParams(
      this.systemApiUrl.concat(LayerConstant.LAYER_GET_LIST_DATA_BY_CONDITION),
      queryParams
    );
    return this.http.get(url);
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
