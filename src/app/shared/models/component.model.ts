import { ComponentModelType } from '../enums/component-type.enum';
import { UserDataModel } from './auth.model';
import { GroupPermissionModel } from './user-permission.model';

export interface DashboardModel {
  id: string;
  code: string;
  name: string;
  permissionGroup: GroupPermissionModel;
}

export interface UserDashboardModel {
  id: string;
  user: UserDataModel;
  dashboard: DashboardModel;
  filterCondition: string;
}

export interface ComponentModel {
  id: string;
  dashboardId: string;
  code: string;
  name: string;
  type: ComponentTypeModel;
  width: ComponentSizeModel;
  height: ComponentSizeModel;
  color: ComponentColorModel;
  icon: string;
  title: string;
  dataSource: any;
  seq: number;
}

export interface ComponentSizeModel {
  code: string;
  name: string;
  value: string;
}

export interface ComponentColorModel {
  code: string;
  name: string;
  value: string;
}

export interface ComponentTypeModel {
  code: ComponentModelType;
  name: string;
}