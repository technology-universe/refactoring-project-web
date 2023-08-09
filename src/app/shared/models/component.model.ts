import { ComponentModelType } from '../enums/component-type.enum';
import { GroupPermissionModel } from './user-permission.model';

export interface DashboardModel {
  id: string;
  code: string;
  name: string;
  role: GroupPermissionModel;
}

export interface ComponentModel {
  id: string;
  dashboardId: string;
  code: string;
  name: string;
  style: ComponentModelStyle;
  dataSource: any;
  seq: number;
}

export interface ComponentModelStyle {
  type: ComponentModelType;
  width: number;
  height: number;
  color: string;
  icon: string;
  title: string;
}
