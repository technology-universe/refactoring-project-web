import { Injectable } from '@angular/core';
import { BackupDataModel } from '../models/backup-data.model';

@Injectable({
  providedIn: 'root'
})
export class BackupDataService {
  monthlyBackup: BackupDataModel = {
    period: "monthly",
    time: "00:00:00",
    weekly_day: "",
    monthly_day: "tuesday",
    monthly_arg: "last",
    save_folder: "C:/Backup/Database"
  }

  constructor() { 
  }

  getBackupData() {
    return this.monthlyBackup
  }
}
