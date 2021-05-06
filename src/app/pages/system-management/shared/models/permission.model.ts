export class GroupPermissionModel {
  id: number;
  group_permission_name : string;
  group_permission_alias : string;
}

export class _GroupPermissionModel {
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

export class PermissionModel {
  id: number;
  module: string;
  permission_name : string;
  permission_url : string;
  permission_alias : string;
  permission_action : ActionModel;
}

export class ActionModel {
  view : number;
  create : number;
  edit : number;
  delete : number;
  sync : number;
}