import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { TTL, CacheConst } from '@core/constant/AnyConstant';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { Constant } from '@app/core/constant/api-system/Constant';
import { DynamicConstant } from '@app/core/constant/api-dynamic/Constant';

@Injectable({
  providedIn: 'root',
})
export class DynamicService {
  private readonly _DYNAMIC_API_URL = environment.DYNAMIC_API_URL;

  reportApiUrl = environment.REPORT_API_URL;
  dictionary: LayerFieldsModel[] = [];

  constructor(private http: HttpClient) {}

  getListObjClass(
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    searchKey
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_DYNAMIC)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes)
      .replace('{searchKey}', searchKey);
    return this.http.get(url);
  }

  getListPagingObjClass(
    pageIndex,
    pageSize,
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    searchKey
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_DYNAMIC)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes)
      .replace('{searchKey}', searchKey);
    return this.http.get(url);
  }

  getObjClassById(id, objClassCode, objClassSubCode, funcModuleCodes) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_DYNAMIC)
      .replace('{id}', id)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  createObjClass(objClassCode, objClassSubCode, funcModuleCodes, data) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_DYNAMIC)
      .replace('/{id}', '')
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.post(url, data);
  }

  updateObjClass(id, objClassCode, objClassSubCode, funcModuleCodes, data) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_DYNAMIC)
      .replace('{id}', id)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.put(url, data);
  }

  deleteObjClass(id, objClassCode, objClassSubCode, funcModuleCodes) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_DYNAMIC)
      .replace('{id}', id)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.delete(url);
  }
}
