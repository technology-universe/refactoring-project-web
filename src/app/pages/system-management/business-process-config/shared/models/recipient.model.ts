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