import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { DynamicConstant } from '@app/core/constant/api-dynamic/Constant';
import {
  ObjFieldDynModel,
  ObjFieldDynViewModel,
} from '@app/shared/models/main.model';
import { Router, UrlSerializer } from '@angular/router';
import { TableStatus } from '@app/shared/enums/table-status.enum';
import { appendQueryParamsToUrl } from '@app/core/utils/token.util';

@Injectable({
  providedIn: 'root',
})
export class DynamicService {
  private readonly _DYNAMIC_API_URL = environment.DYNAMIC_API_URL;

  constructor(
    private http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  //#region Object

  getListObject(
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    searchKey,
    queryParams?: any
  ) {
    let url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_OBJECT)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes)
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
      url = url.concat(urlTreeSerialize.replace('/?', '&'));
    }

    return this.http.get(url);
  }

  getListPagingObject(
    pageIndex,
    pageSize,
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    searchKey,
    queryParams?
  ) {
    let url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_OBJECT)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes)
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
      url = url.concat(urlTreeSerialize.replace('/?', '&'));
    }

    return this.http.get(url);
  }

  getObjectById(id, objClassCode, objClassSubCode, funcModuleCodes) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT)
      .replace('{id}', id)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  getObjectByListId(listId, objClassCode) {
    const data = {
      objClassCode: objClassCode,
      ids: listId,
    };

    const url = this._DYNAMIC_API_URL.concat(
      DynamicConstant.LIST_OBJECT_BY_LIST_ID
    );

    return this.http.post(url, data);
  }

  getObjectGroupByParentObjectClassCode(
    parentObjClassCode,
    sortBy,
    sortOrder,
    objClassCode,
    objClassSubCode,
    funcModuleCodes,
    searchKey
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_OBJECT_GROUP_BY_PARENT_OBJECT_CLASS_CODE)
      .replace('{parentObjectClassCode}', parentObjClassCode)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes)
      .replace('{searchKey}', searchKey);
    return this.http.get(url);
  }

  createObject(objClassCode, objClassSubCode, funcModuleCodes, data) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT)
      .replace('/{id}', '')
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.post(url, data);
  }

  updateObject(id, objClassCode, objClassSubCode, funcModuleCodes, data) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT)
      .replace('{id}', id)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.put(url, data);
  }

  deleteObject(id, objClassCode, objClassSubCode, funcModuleCodes) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT)
      .replace('{id}', id)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.delete(url);
  }

  exportExcelByListId(listId, objClassCode) {
    const data = {
      objClassCode: objClassCode,
      ids: listId,
    };

    const url = this._DYNAMIC_API_URL.concat(
      DynamicConstant.EXPORT_OBJECT_BY_LIST_ID
    );

    return this.http.post(url, data, { responseType: 'blob' });
  }

  exportExcelByObjClassCode(objClassCode, searchKey, queryParams?: any) {
    let url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.EXPORT_OBJECT)
      .replace('{objClassCode}', objClassCode)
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
      url = url.concat(urlTreeSerialize.replace('/?', '&'));
    }

    return this.http.get(url, { responseType: 'blob' });
  }

  exportExcelTemplateByObjClassCode(objClassCode, queryParams?: any) {
    const originalUrl = this._DYNAMIC_API_URL
      .concat(DynamicConstant.EXPORT_OBJECT_TEMPLATE)
      .replace('{objClassCode}', objClassCode);

    const url = appendQueryParamsToUrl(originalUrl, queryParams);
    return this.http.get(url, { responseType: 'blob' });
  }

  importExcelByObjClassCode(objClassCode, formData: FormData) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.IMPORT_OBJECT)
      .replace('{objClassCode}', objClassCode);
    return this.http.post(url, formData);
  }

  //#endregion

  //#region Object Field

  getListPagingObjectField(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    objClassCode = '',
    objClassSubCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_OBJECT_FIELD)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  getListPagingObjectFieldByCode(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    objClassCode = '',
    objClassSubCode = '',
    level = '1',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_OBJECT_FIELD_BY_CODE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes)
      .replace('{level}', level);
    return this.http.get(url);
  }

  getListObjectField(
    sortBy = 'seqNum',
    sortOrder = 'asc',
    objClassCode = '',
    objClassSubCode = '',
    funcModuleCodes = '',
    queryParams?: any
  ) {
    let url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_OBJECT_FIELD)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{objClassCode}', objClassCode)
      .replace('{objClassSubCode}', objClassSubCode)
      .replace('{funcModuleCodes}', funcModuleCodes);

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
      url = url.concat(urlTreeSerialize.replace('/?', '&'));
    }

    return this.http.get(url);
  }

  createObjectField(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL.concat(DynamicConstant.CRUD_OBJECT_FIELD);
    return this.http.post(url, data);
  }

  updateObjectField(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_FIELD)
      .concat(`/${data.id}`);
    return this.http.put(url, data);
  }

  deleteObjectField(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_FIELD)
      .concat(`/${id}`);
    return this.http.delete(url);
  }

  //#endregion

  //#region View Object Field

  getListPagingViewObjectField(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    objClassCode = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_VIEW_OBJECT_FIELD)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{objClassCode}', objClassCode);
    return this.http.get(url);
  }

  getListPagingViewObjectFieldByCode(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    objClassCode = '',
    level = '1'
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_VIEW_OBJECT_FIELD_BY_CODE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{objClassCode}', objClassCode)
      .replace('{level}', level);
    return this.http.get(url);
  }

  getListViewObjectField(
    sortBy = 'seqNum',
    sortOrder = 'asc',
    objClassCode = '',
    enable = '',
    queryParams?
  ) {
    let url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.GET_LIST_VIEW_OBJECT_FIELD)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{enable}', enable)
      .replace('{objClassCode}', objClassCode);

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
      url = url.concat(urlTreeSerialize.replace('/?', '&'));
    }

    return this.http.get(url);
  }

  getViewObjectFieldById(id, queryParams?: any) {
    let url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_VIEW_OBJECT_FIELD)
      .concat(`/${id}`);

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
      url = url.concat(urlTreeSerialize.replace('/?', '?'));
    }

    return this.http.get(url);
  }

  createViewObjectField(data: ObjFieldDynViewModel) {
    const url = this._DYNAMIC_API_URL.concat(
      DynamicConstant.CRUD_VIEW_OBJECT_FIELD
    );
    return this.http.post(url, data);
  }

  updateViewObjectField(data: ObjFieldDynViewModel) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_VIEW_OBJECT_FIELD)
      .concat(`/${data.id}`);
    return this.http.put(url, data);
  }

  deleteViewObjectField(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_VIEW_OBJECT_FIELD)
      .concat(`/${id}`);
    return this.http.delete(url);
  }

  //#endregion

  //#region Object Class

  getListPagingObjectClass(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_OBJECT_CLASS)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  getListPagingObjectClassByCode(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_OBJECT_CLASS_BY_CODE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  getListObjectClass(
    sortBy = 'seqNum',
    sortOrder = 'asc',
    code = '',
    subCode = '',
    searchKey = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_OBJECT_CLASS)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{searchKey}', searchKey)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  getListObjectClassByParentCode(
    sortBy = 'seqNum',
    sortOrder = 'asc',
    tableStatus = TableStatus.CreatedAndUpdated,
    parentObjClassCode = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_OBJECT_CLASS_BY_PARENT_CODE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{tableStatus}', tableStatus)
      .replace('{parentObjClassCode}', parentObjClassCode);
    return this.http.get(url);
  }

  getListObjectClassByGroup(
    sortBy = 'seqNum',
    sortOrder = 'asc',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_OBJECT_CLASS_BY_GROUP)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  getObjectClassById(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_CLASS)
      .concat(`/${id}`);
    return this.http.get(url);
  }

  createObjectClass(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL.concat(DynamicConstant.CRUD_OBJECT_CLASS);
    return this.http.post(url, data);
  }

  updateObjectClass(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_CLASS)
      .concat(`/${data.id}`);
    return this.http.put(url, data);
  }

  deleteObjectClass(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_OBJECT_CLASS)
      .concat(`/${id}`);
    return this.http.delete(url);
  }

  //#endregion

  //#region View Object Class

  getListPagingViewObjectClass(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_VIEW_OBJECT_CLASS)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  getListPagingViewObjectClassByCode(
    sortBy = 'name',
    sortOrder = 'asc',
    searchKey = '',
    pageIndex = '1',
    pageSize = '10',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_PAGING_VIEW_OBJECT_CLASS_BY_CODE)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{pageIndex}', pageIndex)
      .replace('{pageSize}', pageSize)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  getListViewObjectClass(
    sortBy = 'seqNum',
    sortOrder = 'asc',
    code = '',
    subCode = '',
    funcModuleCodes = ''
  ) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_VIEW_OBJECT_CLASS)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{code}', code)
      .replace('{subCode}', subCode)
      .replace('{funcModuleCodes}', funcModuleCodes);
    return this.http.get(url);
  }

  createViewObjectClass(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL.concat(
      DynamicConstant.CRUD_VIEW_OBJECT_CLASS
    );
    return this.http.post(url, data);
  }

  updateViewObjectClass(data: ObjFieldDynModel) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_VIEW_OBJECT_CLASS)
      .concat(`/${data.id}`);
    return this.http.put(url, data);
  }

  deleteViewObjectClass(id) {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.CRUD_VIEW_OBJECT_CLASS)
      .concat(`/${id}`);
    return this.http.delete(url);
  }

  //#endregion

  //#region Operator

  getListOperator(sortBy = 'seqNum', sortOrder = 'asc', dataType = '') {
    const url = this._DYNAMIC_API_URL
      .concat(DynamicConstant.LIST_OPERATOR)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{dataType}', dataType);
    return this.http.get(url);
  }

  //#endregion

  //#region Report

  statistic(data) {
    const url = this._DYNAMIC_API_URL.concat(DynamicConstant.STATISTIC);
    return this.http.post(url, data);
  }

  //#endregion
}
