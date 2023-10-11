import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { AggregateType } from '@app/shared/enums/aggregate-type.enum';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly _SYSTEM_API_URL = environment.SYSTEM_API_URL;

  constructor(private _http: HttpClient) {}

  //#region Dashboard

  getListDashboard(code: string, permissionGroupCode: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_GET_LIST)
      .replace('{code}', code)
      .replace('{permissionGroupCode}', permissionGroupCode);
    return this._http.get(url);
  }

  getListDashboardByUserId(userId: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_GET_LIST_BY_USER_ID)
      .replace('{userId}', userId);
    return this._http.get(url);
  }

  getListPagingDashboard(
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_GET_LIST_PAGING)
      .replace('{pageIndex}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);
    return this._http.get(url);
  }

  getListDashboardByGroupPermission(permissionGroupId: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_GET_BY_GROUP)
      .replace('{permissionGroupId}', permissionGroupId);
    return this._http.get(url);
  }

  getDashboardById(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_CRUD)
      .replace('{id}', id);
    return this._http.get(url);
  }

  createDashboard(data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_CRUD)
      .replace('/{id}', '');
    return this._http.post(url, data);
  }

  updateDashboard(id: string, data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_CRUD)
      .replace('{id}', id);
    return this._http.put(url, data);
  }

  deleteDashboard(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_CRUD)
      .replace('{id}', id);
    return this._http.delete(url);
  }

  //#endregion

  //#region UserDashboard

  getUserDashboardByUserId(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.USER_DASHBOARD_GET_BY_USER_ID)
      .replace('{id}', id);
    return this._http.get(url);
  }

  upsertUserDashboard(data: any) {
    const url = this._SYSTEM_API_URL.concat(Constant.USER_DASHBOARD_UPSERT);
    return this._http.post(url, data);
  }

  //#endregion

  //#region Component

  getListComponent(
    code: string,
    dashboardCode: string,
    sortBy: string,
    sortOrder: string
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_GET_LIST)
      .replace('{code}', code)
      .replace('{dashboardCode}', dashboardCode)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder);
    return this._http.get(url);
  }

  getListPagingComponent(
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_GET_LIST_PAGING)
      .replace('{pageIndex}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);
    return this._http.get(url);
  }

  getListComponentByDashboardId(dashboardId: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_GET_BY_DASHBOARD)
      .replace('{dashboardId}', dashboardId);
    return this._http.get(url);
  }

  getComponentById(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_CRUD)
      .replace('{id}', id);
    return this._http.get(url);
  }

  createComponent(data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_CRUD)
      .replace('/{id}', '');
    return this._http.post(url, data);
  }

  updateComponent(id: string, data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_CRUD)
      .replace('{id}', id);
    return this._http.put(url, data);
  }

  deleteComponent(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_CRUD)
      .replace('{id}', id);
    return this._http.delete(url);
  }

  getDataSource(
    objClassId: string,
    objFieldId: string,
    filterType: string,
    fromDate: string,
    toDate: string,
    componentType: string,
    refresh: boolean
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_GET_DATASOURCE)
      .replace('{objClassId}', objClassId)
      .replace('{objFieldId}', objFieldId)
      .replace('{filterType}', filterType)
      .replace('{fromDate}', fromDate)
      .replace('{toDate}', toDate)
      .replace('{componentType}', componentType)
      .replace('{refresh}', refresh?.toString() ?? '');
    return this._http.get(url);
  }

  //#endregion

  //#region Component color

  getListComponentColor(code: string, dashboardCode: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_COLOR_GET_LIST)
      .replace('{code}', code)
      .replace('{dashboardCode}', dashboardCode);
    return this._http.get(url);
  }

  getListPagingComponentColor(
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_COLOR_GET_LIST_PAGING)
      .replace('{pageIndex}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);
    return this._http.get(url);
  }

  getComponentColorById(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_COLOR_CRUD)
      .replace('{id}', id);
    return this._http.get(url);
  }

  createComponentColor(data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_COLOR_CRUD)
      .replace('/{id}', '');
    return this._http.post(url, data);
  }

  updateComponentColor(id: string, data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_COLOR_CRUD)
      .replace('{id}', id);
    return this._http.put(url, data);
  }

  deleteComponentColor(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_COLOR_CRUD)
      .replace('{id}', id);
    return this._http.delete(url);
  }

  //#endregion

  //#region Component type

  getListComponentType(code: string, dashboardCode: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_TYPE_GET_LIST)
      .replace('{code}', code)
      .replace('{dashboardCode}', dashboardCode);
    return this._http.get(url);
  }

  getListPagingComponentType(
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_TYPE_GET_LIST_PAGING)
      .replace('{pageIndex}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);
    return this._http.get(url);
  }

  getComponentTypeById(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_TYPE_CRUD)
      .replace('{id}', id);
    return this._http.get(url);
  }

  createComponentType(data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_TYPE_CRUD)
      .replace('/{id}', '');
    return this._http.post(url, data);
  }

  updateComponentType(id: string, data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_TYPE_CRUD)
      .replace('{id}', id);
    return this._http.put(url, data);
  }

  deleteComponentType(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_TYPE_CRUD)
      .replace('{id}', id);
    return this._http.delete(url);
  }

  //#endregion

  //#region Component size

  getListComponentSize(code: string, dashboardCode: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_SIZE_GET_LIST)
      .replace('{code}', code)
      .replace('{dashboardCode}', dashboardCode);
    return this._http.get(url);
  }

  getListPagingComponentSize(
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string
  ) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_SIZE_GET_LIST_PAGING)
      .replace('{pageIndex}', pageIndex.toString())
      .replace('{pageSize}', pageSize.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);
    return this._http.get(url);
  }

  getComponentSizeById(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_SIZE_CRUD)
      .replace('{id}', id);
    return this._http.get(url);
  }

  createComponentSize(data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_SIZE_CRUD)
      .replace('/{id}', '');
    return this._http.post(url, data);
  }

  updateComponentSize(id: string, data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_SIZE_CRUD)
      .replace('{id}', id);
    return this._http.put(url, data);
  }

  deleteComponentSize(id: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.DASHBOARD_COMPONENT_SIZE_CRUD)
      .replace('{id}', id);
    return this._http.delete(url);
  }

  //#endregion
}
