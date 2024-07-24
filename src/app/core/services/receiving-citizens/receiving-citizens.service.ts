import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Router, UrlSerializer } from '@angular/router';
import { Constant } from './receiving-citizens.constants';

@Injectable({
  providedIn: 'root',
})
export class ReceivingCitizensService {
  mainApiUrl = environment.MAIN_API_URL;
  reportApiUrl = environment.REPORT_API_URL;

  constructor(
    private http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  //#region ReceivingCitizens02XLDDoc

  getListPagingReceivingCitizens02XLDDoc(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DOC_LIST_PAGING)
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

  getListReceivingCitizens02XLDDoc(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DOC_LIST)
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

  getReceivingCitizens02XLDDoc(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DOC_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createReceivingCitizens02XLDDoc(data) {
    const url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DOC_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateReceivingCitizens02XLDDoc(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DOC_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteReceivingCitizens02XLDDoc(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DOC_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ReceivingCitizens02XLDData

  getListPagingReceivingCitizens02XLDData(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DATA_LIST_PAGING)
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

  getListReceivingCitizens02XLDData(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DATA_LIST)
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

  getReceivingCitizens02XLDData(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DATA_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createReceivingCitizens02XLDData(data) {
    const url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DATA_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateReceivingCitizens02XLDData(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DATA_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteReceivingCitizens02XLDData(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_DATA_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ReceivingCitizens02XLDReport

  reportReceivingCitizens02XLD(docCode: string) {
    const url = this.reportApiUrl
      .concat(Constant.RECEIVING_CITIZENS_02_XLD_REPORT)
      .replace('{doc}', docCode);
    return this.http.get(url, { responseType: 'blob' });
  }

  //#endregion
}
