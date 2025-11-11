import { DistrictModel } from '@app/shared/models/main.model';
import { UsersModel } from '../models/user.model';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

export class GroupPermissionModel {
  id: string;
  code : string;
  createdAt : string;
  name: string;
  status: number;
  type?: number;
  statusUpdAt: string;
  updatedAt: string;
  defaultMenuId?: string;
}

export class GroupPermissionActionModel {
  code : string;
  name: string;
  domainId: string;
  type: any;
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
  allowApprove: number
  ​​​createdAt: string
  ​​​id: string
  objClass: ObjClassModel
  ​​​permissionGroup: GroupPermissionModel
  ​​​updatedAt: string
}

export class PermissionActionModel {
  allowCreate: number
  allowDelete: number
  ​​​allowUpdate: number
  ​​​allowView: number
  allowApprove: number
  objClass: ObjClassModel
  ​​​permissionGroup: GroupPermissionModel
}

export class PermissionAreaModel {
  id: string;
  ​​​permissionGroup: GroupPermissionModel;
  district: DistrictModel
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

export class ObjClassModel {
  ​​​code: string;
  createdAt: string;
  funcModuleCode?: FuncModuleCode;
  hasPerm: number; ​​
  hasShape: number;  ​​
  iconUrl: string;  ​​
  id: string;​​
  layerUrl: string;  ​​
  name: string; ​​
  nameEn: string;  ​​
  shapeType: string;  ​​
  subCode: string;
  parentObjClassCode?: string;
}

export class ObjClassActionModel {
  ​​​code: string;
  subCode: string;
  name: string; ​​
  nameEn: string; 
  hasPerm: number; ​​
  hasShape: number;
  funcModuleCode: string;
  ​​shapeType: string;
  iconUrl: string;  ​​
  layerUrl: string;  ​​
}

export class FuncModuleModel {
  id: string;
  createdAt: string;
  code: string;
  name: string;
  nameEn: string;
}

export class MenuActionModel {
  id: number;
  seq: string;
  name: string;
  path: string;​
  iConUrl: string;
}