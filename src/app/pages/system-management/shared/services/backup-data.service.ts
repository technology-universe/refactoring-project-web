import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Constant } from '@app/core/constant/api-system/Constant';
import { environment } from '@env/environment';
import { BackupDataModel } from '../models/backup-data.model';

@Injectable({
  providedIn: 'root',
})
export class BackupDataService {
  mainApiUrl = environment.MAIN_API_URL;
  systemApiUrl = environment.SYSTEM_API_URL;

  monthlyBackup: BackupDataModel = {
    period: 'monthly',
    time: '00:00:00',
    weekly_day: '',
    monthly_day: 'tuesday',
    monthly_arg: 'last',
    save_folder: 'C:/Backup/Database',
  };

  constructor(private http: HttpClient) {}

  getBackupData() {
    return this.monthlyBackup;
  }

  quickBackup(database: string = environment.BACKUP_NAME) {
    const url = this.systemApiUrl
      .concat(Constant.QUICK_BACKUP)
      .replace('{database}', database);

    return this.http.get(url);
  }

  quickBackupV2(database: string = environment.BACKUP_NAME, folderCode: string = '') {
    const url = this.systemApiUrl
      .concat(Constant.QUICK_BACKUP_V2)
      .replace('{database}', database)
      .replace('{folderCode}', folderCode);

    return this.http.get(url);
  }

  getBackupConfig(sortBy: string = 'name', sortOrder: string = 'asc') {
    const url = this.mainApiUrl
      .concat(Constant.GET_BACKUP_CONFIG)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder);

    return this.http.get(url);
  }

  createBackupConfig(data) {
    const url = this.mainApiUrl.concat(Constant.CRUD_CONFIG);

    return this.http.post(url, data);
  }

  updateBackupConfig(data) {
    const url = this.mainApiUrl.concat(Constant.CRUD_CONFIG).concat(`/${data?.id}`);

    return this.http.put(url, data);
  }
}
