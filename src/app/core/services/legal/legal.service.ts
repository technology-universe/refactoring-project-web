import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { Router, UrlSerializer } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class LegalService {
  mainApiUrl = environment.MAIN_API_URL;
  reportApiUrl = environment.REPORT_API_URL;

  constructor(
    private http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  //#region LegislationCategories

  getListPagingLegislationCategories(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CATEGORIES_LIST_PAGING)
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

  getListLegislationCategories(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CATEGORIES_LIST)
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

  getLegislationCategory(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CATEGORIES_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createLegislationCategories(data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CATEGORIES_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateLegislationCategories(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CATEGORIES_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteLegislationCategories(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CATEGORIES_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region LegislationCriteriaElement

  getListPagingLegislationCriteriaElement(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CRITERIAS_ELEMENT_LIST_PAGING)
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

  getListLegislationCriteriaElement(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CRITERIAS_ELEMENT_LIST)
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

  getLegislationCriteriaElement(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CRITERIAS_ELEMENT_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createLegislationCriteriaElement(data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CRITERIAS_ELEMENT_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateLegislationCriteriaElement(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CRITERIAS_ELEMENT_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteLegislationCriteriaElement(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CRITERIAS_ELEMENT_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region LegislationCorruptionDoc

  getListPagingLegislationCorruptionDoc(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_DOC_LIST_PAGING)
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

  getListLegislationCorruptionDoc(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_DOC_LIST)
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

  getLegislationCorruptionDoc(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_DOC_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createLegislationCorruptionDoc(data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_DOC_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateLegislationCorruptionDoc(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_DOC_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteLegislationCorruptionDoc(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_DOC_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  exportLegislationCorruptionDoc(docType: string, docId: string) {
    const url = this.reportApiUrl
      .concat(Constant.LEGISLATION_EXPORT)
      .replace('{docType}', docType)
      .replace('{docId}', docId);
    return this.http.get(url, { responseType: 'blob' });
  }

  //#endregion

  //#region LegislationCorruptionCases

  getListPagingLegislationCorruptionCases(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_CASE_LIST_PAGING)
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

  getListLegislationCorruptionCases(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_CASE_LIST)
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

  getLegislationCorruptionCases(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_CASE_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createLegislationCorruptionCases(data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_CASE_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateLegislationCorruptionCases(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_CASE_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteLegislationCorruptionCases(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_CORRUPTION_CASE_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region LegislationDoc01PCTN

  getListPagingLegislationDoc01PCTN(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_LIST_PAGING)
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

  getListLegislationDoc01PCTN(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_LIST)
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

  getLegislationDoc01PCTN(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createLegislationDoc01PCTN(data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateLegislationDoc01PCTN(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteLegislationDoc01PCTN(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region LegislationDoc01PCTNData

  getListPagingLegislationDoc01PCTNData(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_DATA_LIST_PAGING)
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

  getListLegislationDoc01PCTNData(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_DATA_LIST)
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

  getLegislationDoc01PCTNData(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_DATA_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createLegislationDoc01PCTNData(data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_DATA_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateLegislationDoc01PCTNData(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_DATA_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteLegislationDoc01PCTNData(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.LEGISLATION_DOC_01PCTN_DATA_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion
}
