import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router, UrlSerializer } from '@angular/router';
import { environment } from '@env/environment';
import { Constant } from './receiving-citizens.constants';

@Injectable({
  providedIn: 'root',
})
export class CompositeService {
  mainApiUrl = environment.MAIN_API_URL;
  reportApiUrl = environment.REPORT_API_URL;

  constructor(
    private http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  getListPagingComposite(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPOSITE_LIST_PAGING)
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

  createComposite(data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPOSITE_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComposite(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPOSITE_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComposite(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPOSITE_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }
  exportComposite(docId: string) {
    // const url = "http://localhost:9979/doit-api-report/v1/ReceivingCitizensComposite?id={docId}"
    const url = this.reportApiUrl
      .concat(Constant.COMPOSITE_EXPORT)
      .replace('{docId}', docId);
    return this.http.get(url, { responseType: 'blob' });
  }
  getComposite(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPOSITE_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }
  // CaseNumber
  createCaseNumber(data) {
    const url = this.mainApiUrl
      .concat(Constant.CASENUMBER_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateCaseNumber(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.CASENUMBER_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }
  // GroupPeople
  createGroupPeople(data) {
    const url = this.mainApiUrl
      .concat(Constant.GROUPPEOPLE_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateGroupPeople(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.GROUPPEOPLE_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }
  // Meet
  createMeet(data) {
    const url = this.mainApiUrl.concat(Constant.MEET_CRUD).replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateMeet(id: string, data) {
    const url = this.mainApiUrl.concat(Constant.MEET_CRUD).replace('{id}', id);
    return this.http.put(url, data);
  }
  // Result
  createResult(data) {
    const url = this.mainApiUrl
      .concat(Constant.RESULT_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateResult(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.RESULT_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }
}
