export class GroupPermissionModel {
  id: string;
  code : string;
  createdAt : string;
  name: string;
  status: number;
  statusUpdAt: string;
  updatedAt: string;
}

export class ActionGroupPermissionModel {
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

export class ActionPermissionObjectModel {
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