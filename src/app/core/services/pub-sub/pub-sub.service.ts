import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Constant } from '@app/core/constant/api-system/Constant';
import {
  ComponentModel,
  DashboardModel,
} from '@app/shared/models/component.model';
import { environment } from '@env/environment';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PubSubService {
  systemApiUrl = environment.SYSTEM_API_URL;

  constructor(private _httpClient: HttpClient) {}

  //sidebar click button
  public onSidebarClickSubject = new Subject<any>();
  onSidebarClickSubjectEvent = this.onSidebarClickSubject.asObservable();

  onSidebarClick(data) {
    this.onSidebarClickSubject.next(data);
  }

  //onChange avatar
  public onChangeAvatarSubject = new Subject<void>();
  onChangeAvatarSubjectEvent = this.onChangeAvatarSubject.asObservable();

  onChangeAvatar() {
    this.onChangeAvatarSubject.next();
  }

  //sidebar onCollapsed button
  public onCollapsedSidebarSubject = new Subject<boolean>();
  onCollapsedSidebarSubjectEvent =
    this.onCollapsedSidebarSubject.asObservable();

  onCollapsedSidebar() {
    this.onCollapsedSidebarSubject.next();
  }

  //popup data onClosed
  public onClosedPopupDataSubject = new Subject<boolean>();
  onClosedPopupDataSubjectEvent = this.onClosedPopupDataSubject.asObservable();

  onClosedPopupData() {
    this.onClosedPopupDataSubject.next();
  }

  //search widget onSelect
  public onSelectLayerSubject = new Subject<object>();
  onSelectLayerSubjectEvent = this.onSelectLayerSubject.asObservable();

  onSelectLayerPub(data: object) {
    this.onSelectLayerSubject.next(data);
  }

  //auto form selectbox onSelect
  public onSelectSelectboxSubject = new Subject<object>();
  onSelectSelectboxSubjectEvent = this.onSelectSelectboxSubject.asObservable();

  onSelectSelectboxPub(data: object) {
    this.onSelectSelectboxSubject.next(data);
  }

  //link table map onFillingCoordinates
  public onFillingCoordinatesSubject = new Subject<object>();  
  public onChangeGISValueSubject = new Subject<any>();

  onFillingCoordinatesSubjectEvent =
    this.onFillingCoordinatesSubject.asObservable();
  onChangeGISValueSubjectEvent =
    this.onChangeGISValueSubject.asObservable();

  onFillingCoordinates(data: object) {
    this.onFillingCoordinatesSubject.next(data);
  }

  onChangeGISValue(data: any) {
    this.onChangeGISValueSubject.next(data);
  }

  //event toggle footer
  public onToggleFooterSubject = new Subject<boolean>();
  onToggleFooterSubjectEvent = this.onToggleFooterSubject.asObservable();

  onToggleFooter(isShowFooter: boolean) {
    localStorage.setItem('isShowFooter', isShowFooter.toString());
    this.onToggleFooterSubject.next(isShowFooter);
  }

  // [Dashboard]: Update list component
  public onReloadListComponentSubject = new Subject<ComponentModel[]>();
  public onReloadRemoteListComponentSubject = new Subject<DashboardModel>();
  public onReloadDataComponentSubject = new Subject<any>();
  public onInsertComponentSubject = new Subject<ComponentModel>();
  public onUpdateComponentSubject = new Subject<ComponentModel>();
  public onDeleteComponentSubject = new Subject<ComponentModel>();
  onReloadListComponentSubjectEvent =
    this.onReloadListComponentSubject.asObservable();
  onReloadRemoteListComponentSubjectEvent =
    this.onReloadRemoteListComponentSubject.asObservable();
    onReloadDataComponentSubjectEvent =
      this.onReloadDataComponentSubject.asObservable();
  onInsertComponentSubjectEvent = this.onInsertComponentSubject.asObservable();
  onUpdateComponentSubjectEvent = this.onUpdateComponentSubject.asObservable();
  onDeleteComponentSubjectEvent = this.onDeleteComponentSubject.asObservable();

  getListComponent(): ComponentModel[] {
    const listComponentJSON = localStorage.getItem('listComponent');
    const listComponent = JSON.parse(listComponentJSON) ?? [];
    return listComponent;
  }
  getSysParam(code: string) {
    let url = this.systemApiUrl.concat(Constant.GET_SYS_PARAM)
                             .replace("{code}", code)                                 
    return this._httpClient.get(url);
  }

  getListComponentByDashboardId(dashboardId: string): ComponentModel[] {
    const listComponentJSON = localStorage.getItem('listComponent');
    const listComponent = JSON.parse(listComponentJSON) ?? [];
    const result = listComponent.filter(
      (component) => component.dashboardId === dashboardId
    );
    return result;
  }

  setListComponent(listComponent: ComponentModel[]) {
    const listComponentJSON = JSON.stringify(listComponent);
    localStorage.setItem('listComponent', listComponentJSON);
  }

  sortListComponent(listComponent): ComponentModel[] {
    const result = listComponent.sort((c1, c2) => c1.seq - c2.seq);
    return result;
  }

  onReloadListComponent(dashboardId: string) {
    const listComponent = this.getListComponentByDashboardId(dashboardId);
    const result = this.sortListComponent(listComponent);
    this.onReloadListComponentSubject.next(result);
  }

  onReloadRemoteListComponent(dashboard?: DashboardModel) {
    this.onReloadRemoteListComponentSubject.next(dashboard);
  }

  onReloadDataComponent(filterCondition: any, refresh: boolean) {
    this.onReloadDataComponentSubject.next({
      filterCondition: filterCondition,
      refresh: refresh
    });
  }

  onInsertComponent(component: ComponentModel) {
    const listComponent = this.getListComponent();
    listComponent.push(component);
    this.setListComponent(listComponent);
    this.onReloadListComponent(component.dashboardId);
  }

  onUpdateComponent(component: ComponentModel) {
    const listComponent = this.getListComponent();
    const index = listComponent.findIndex(
      (element) => element.id === component.id
    );
    if (index !== -1) {
      listComponent[index] = component;
    }
    this.setListComponent(listComponent);
    this.onReloadListComponent(component.dashboardId);
  }

  onDeleteComponent(component: ComponentModel) {
    const listComponent = this.getListComponent();
    const listNewComponent = listComponent.filter(
      (element) => element.id !== component.id
    );
    this.setListComponent(listNewComponent);
    this.onReloadListComponent(component.dashboardId);
  }

  // [Dashboard]: Update list dashboard
  public onReloadListDashboardSubject = new Subject<DashboardModel[]>();
  public onInsertDashboardSubject = new Subject<DashboardModel>();
  public onUpdateDashboardSubject = new Subject<DashboardModel>();
  public onDeleteDashboardSubject = new Subject<DashboardModel>();
  onReloadListDashboardSubjectEvent =
    this.onReloadListDashboardSubject.asObservable();
  onInsertDashboardSubjectEvent = this.onInsertDashboardSubject.asObservable();
  onUpdateDashboardSubjectEvent = this.onUpdateDashboardSubject.asObservable();
  onDeleteDashboardSubjectEvent = this.onDeleteDashboardSubject.asObservable();

  getListDashboard(): DashboardModel[] {
    const listDashboardJSON = localStorage.getItem('listDashboard');
    const listDashboard = JSON.parse(listDashboardJSON) ?? [];
    return listDashboard;
  }

  setListDashboard(listDashboard: DashboardModel[]) {
    const listDashboardJSON = JSON.stringify(listDashboard);
    localStorage.setItem('listDashboard', listDashboardJSON);
  }

  sortListDashboard(listDashboard): DashboardModel[] {
    const result = listDashboard.sort((c1, c2) => c1.seq - c2.seq);
    return result;
  }

  filterListDashboard(searchKey: string): DashboardModel[] {
    const searchKeyLowerCase = searchKey?.toLowerCase();
    const listDashboard = this.getListDashboard();
    const result = listDashboard.filter(dashboard => {
      const code = dashboard?.code?.toLowerCase();
      const name = dashboard?.name?.toLowerCase();
      return code.includes(searchKeyLowerCase) || name.includes(searchKeyLowerCase);
    });
    return result;
  }

  getDashboardById(id: string): DashboardModel {
    const listDashboard = this.getListDashboard();
    const dashboard = listDashboard.find((dashboard) => dashboard.id === id);
    return dashboard;
  }

  getDashboardByPermissionGroupId(permissionGroupId: string): DashboardModel {
    const listDashboard = this.getListDashboard();
    const dashboard = listDashboard.find((dashboard) => dashboard.permissionGroup.id === permissionGroupId);
    return dashboard;
  }

  onReloadListDashboard() {
    const listDashboard = this.getListDashboard();
    const result = this.sortListDashboard(listDashboard);
    this.onReloadListDashboardSubject.next(result);
  }

  onInsertDashboard(dashboard: DashboardModel) {
    const listDashboard = this.getListDashboard();
    listDashboard.push(dashboard);
    this.setListDashboard(listDashboard);
    const result = this.sortListDashboard(listDashboard);
    this.onReloadListDashboardSubject.next(result);
  }

  onUpdateDashboard(dashboard: DashboardModel) {
    const listDashboard = this.getListDashboard();
    const index = listDashboard.findIndex(
      (element) => element.id === dashboard.id
    );
    if (index !== -1) {
      listDashboard[index] = dashboard;
    }
    this.setListDashboard(listDashboard);
    const result = this.sortListDashboard(listDashboard);
    this.onReloadListDashboardSubject.next(result);
  }

  onDeleteDashboard(dashboard: DashboardModel) {
    const listDashboard = this.getListDashboard();
    const listNewDashboard = listDashboard.filter(
      (element) => element.id !== dashboard.id
    );
    this.setListDashboard(listNewDashboard);
    const result = this.sortListDashboard(listNewDashboard);
    this.onReloadListDashboardSubject.next(result);
  }
}
