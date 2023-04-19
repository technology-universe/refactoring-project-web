import { Component, OnInit, ViewChild } from '@angular/core';
import { BackupDataService } from '../shared/services/backup-data.service';
import { BackupDataModel } from '../shared/models/backup-data.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmInputModalComponent } from '@reused/confirm-input-modal/confirm-input-modal.component';

@Component({
  selector: 'app-backup-data',
  templateUrl: './backup-data.component.html',
  styleUrls: ['./backup-data.component.scss']
})
export class BackupDataComponent implements OnInit {
  data: BackupDataModel  = {
    period: "",
    time: "",
    weekly_day: "",
    monthly_day: "",
    monthly_arg: "",
    save_folder: ""
  };
  //delete modal
  @ViewChild(ConfirmInputModalComponent) backupModal: ConfirmInputModalComponent;
  title: string;
  subTitle: string;
  modalType: string;

  constructor(private backupService: BackupDataService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.data = this.backupService.getBackupData();
  }

  checkPeriod(period: string){
    if (this.data.period === period) return true;
    else return false;
  }

  onCheckPeriod(period: string){
    this.data.period = period;
  }

  //Weekly selection
  onChangeWeeklyDate(value){
    this.data.weekly_day = value;
  }

  selectedWeeklyDate(){
    return this.data.weekly_day;
  }

  //Monthly selection
  onChangeMonthlyDate(value){
    this.data.monthly_day = value;
  }

  selectedMonthlyDate(){
    return this.data.monthly_day;
  }

  onChangeMonthlyArg(value){
    this.data.monthly_arg = value;
  }

  selectedMonthlyArg(){
    return this.data.monthly_arg;
  }

  submit(){
    //check ràng buộc trước khi submit
    if (this.data.period == "monthly" && this.data.monthly_arg == ""){
      this.toast.warning(this.translate.instant("backup_data-warning_status"));
    } else if (this.data.period == "weekly" && this.data.weekly_day == "") {
      this.toast.warning(this.translate.instant("backup_data-warning_status"));
    } else if (this.data.time == "" || this.data.save_folder == "") {
      this.toast.warning(this.translate.instant("backup_data-warning_status"));
    } else {
      this.toast.success(this.translate.instant("backup_data-success_status"));
    }
  }

  openModal(){
    this.title = "backup_data-quick_backup_title";
    this.subTitle = "backup_data-quick_backup_subtitle";
    this.modalType = "normal";
    this.backupModal.open(this.data);
  }

  quickBackup($event){
    const path = $event.inputValue as string;
    if (!this.isValidPath(path)) {
      this.toast.error(this.translate.instant("backup_data-quick_backup-invalid_path"));
      return;
    }
    this.backupModal.close();
    this.toast.success(this.translate.instant("backup_data-quick_backup-success"));
  }

  isValidPath(path: string) {
    const regex = new RegExp(/^(\/|([A-z]+\:\/))([A-z0-9-_+]+\/)*([A-z0-9]+)$/);
    const result = regex.test(path);
    return result;
  }
}
