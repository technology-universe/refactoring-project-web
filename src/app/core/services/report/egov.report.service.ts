import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { Router, UrlSerializer } from '@angular/router';
import { EGOV_REPORT } from '@app/core/constant/api-report/egov.report.constant';

@Injectable({
  providedIn: 'root',
})
export class EgovReportService {
  constructor(
    private _http: HttpClient,
    private _urlSerializer: UrlSerializer,
    private _router: Router
  ) {}

  systemApiUrl = environment.SYSTEM_API_URL;

  getList(
    objClassCode: string,
    queryParams?: any & {
      sortBy: 'code';
      sortOrder: 'asc';
      searchKey: '';
    }
  ) {
    let url = this.systemApiUrl.concat(EGOV_REPORT.CRUD, '/', objClassCode);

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
      const params: any = new URL(url).searchParams;
      url = url.concat(
        urlTreeSerialize.replace('/?', params?.size > 0 ? '&' : '?')
      );
    }

    return this._http.get(url);
  }

  getListPaging(
    objClassCode: string,
    queryParams?: any & {
      pageIndex: 1;
      pageSize: 10;
      sortBy: 'code';
      sortOrder: 'asc';
      searchKey: '';
    }
  ) {
    let url = this.systemApiUrl.concat(EGOV_REPORT.CRUD, '/', objClassCode);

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
      const params: any = new URL(url).searchParams;
      url = url.concat(
        urlTreeSerialize.replace('/?', params?.size > 0 ? '&' : '?')
      );
    }

    return this._http.get(url);
  }

  create(objClassCode: string, data: any) {
    const url = this.systemApiUrl.concat(EGOV_REPORT.CRUD, '/', objClassCode);
    return this._http.post(url, data);
  }

  update(objClassCode: string, id: string, data: any) {
    const url = this.systemApiUrl.concat(
      EGOV_REPORT.CRUD,
      '/',
      objClassCode,
      id
    );
    return this._http.put(url, data);
  }

  // Values

  getListValue(
    queryParams?: any & {
      sortBy: 'code';
      sortOrder: 'asc';
      searchKey: '';
    }
  ) {
    let url = this.systemApiUrl.concat(EGOV_REPORT.CRUD_VALUES);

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
      const params: any = new URL(url).searchParams;
      url = url.concat(
        urlTreeSerialize.replace('/?', params?.size > 0 ? '&' : '?')
      );
    }

    return this._http.get(url);
  }

  createValue(data: any) {
    const url = this.systemApiUrl.concat('EgovReport/EgovObject/UpdateValues');
    return this._http.post(url, data);
  }
}
