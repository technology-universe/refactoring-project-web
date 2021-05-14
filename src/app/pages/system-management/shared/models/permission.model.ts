import { UsersModel } from '../models/user.model';

export class GroupPermissionModel {
  id: string;
  code : string;
  createdAt : string;
  name: string;
  status: number;
  statusUpdAt: string;
  updatedAt: string;
}

export class GroupPermissionActionModel {
  code : string;
  name: string;
}

export class PermissionObjectModel {
  id: string;
  type : string;
  createdAt : string;
  name: string;
  status: number;
  statusUpdAt: string;
  updatedAt: string;
}

export class PermissionObjectActionModel {
  type : string;
  name: string;
}

export class ActionModel {
  view : number;
  create : number;
  edit : number;
  delete : number;
  sync : number;
}

export class PermissionModel {
  id: number;
  module: string;
  permission_name : string;
  permission_url : string;
  permission_alias : string;
  permission_action : ActionModel;
}

export class _PermissionModel {
  allowCreate: number
  allowDelete: number
  ​​​allowUpdate: number
  ​​​allowView: number
  ​​​createdAt: string
  ​​​id: string
  ​​​permObject: PermissionObjectModel
  ​​​permissionGroup: GroupPermissionModel
  ​​​updatedAt: string
}

export class PermissionActionModel {
  allowCreate: number
  allowDelete: number
  ​​​allowUpdate: number
  ​​​allowView: number
  ​​​permObject: PermissionObjectModel
  ​​​permissionGroup: GroupPermissionModel
}

export class UserPermissionModel {
  id: string;
  ​​​permissionGroup: GroupPermissionModel;
  user: UsersModel
}

export class UserPermissionActionModel {
  ​​​permissionGroup: GroupPermissionModel;
  user: UsersModel
}