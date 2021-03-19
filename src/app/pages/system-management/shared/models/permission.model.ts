export class GroupPermissionModel {
  id: number;
  group_permission_name : string;
  group_permission_alias : string;
  group_permission_members : number[];
  group_permission_usersId : number[];
}

export class PermissionModel {
  id: number;
  permission_name : string;
  permission_url : string;
  permission_alias : string;
}