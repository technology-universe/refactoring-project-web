export class SystemLogModel {
  id: number;
  name : string;
  mail: string;
  authorize: number;
  last_login: string;
  last_logout : string;
}

export class DatabaseLogModel {
  id: number;
  name : string;
  authorize: number;
  last_update: string;
  action: string;
  layer: string;
}

export class FileLogModel {
  id: number;
  name : string;
  authorize: number;
  last_update: string;
  action: string;
  file_id: string;
}

export class SyncLogModel {
  id: number;
  layer : string;
  name: string;
  last_update: string;
  last_upload: string;
}

export class ObjClassLogModel {
  id: string;
  name: string;
  code: string;
  subCode?: string;
}

export class SysUserLogModel {
  "user": {
    "firstName": string;
    "lastName": string;
    "username": string;
    "email": string;
    "id": string;
  };
  "objClass": ObjClassLogModel;
  "action": {
    "code":string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "timestamp": string;
  "id": string;
  dataAfter?: string;
  dataBefore?: string;
}

export class AccessLogModel {
  "user": {
    "firstName": string;
    "lastName": string;
    "username": string;
    "email": string;
    "id": string;
  };
  "action": {
    "code":string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "result": {
    "code":string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "createdAt": string;
  "id": string;
}

export class FilterTypeModel {
  type: string;
  currentSelect: any;
}

