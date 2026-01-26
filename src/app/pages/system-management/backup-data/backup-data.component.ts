import { Component, OnInit, ViewChild } from '@angular/core';
import { BackupDataService } from '../shared/services/backup-data.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@app/core/lib/validator';
import { SyncJobModel } from '@app/pages/system-management/shared/models/sync-job.model';
import { formatDate } from '@angular/common';
import { Basic } from '@app/core/lib/basic';
import {
  SyncDataModel,
  SyncStatusModel,
  SyncTaskModel,
} from '../shared/models/sync-task.model';
import { SyncTaskService } from '../shared/services/sync-task.service';
import { MainService } from '@app/core/services/main/main.service';
import { saveAs } from 'file-saver';
import { environment } from '@env/environment';
import { ObjTypeModel } from '@app/shared/models/main.model';

@Component({
  selector: 'app-backup-data',
  templateUrl: './backup-data.component.html',
  styleUrls: ['./backup-data.component.scss'],
})
export class BackupDataComponent implements OnInit {
  @ViewChild(ConfirmModalComponent) backupModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;
  // create from job tab
  jobById: string;

  date = new Date();
  firstDay = new Date(this.date.getFullYear(), this.date.getMonth(), 1);
  today: string = formatDate(
    this.firstDay.toISOString(),
    'yyyy-MM-dd',
    'en-US'
  );
  // today: string = formatDate(new Date().toISOString(), 'yyyy-MM-dd', 'en-US');
  data: SyncDataModel = {
    // Hàng ngày, hàng tháng, hàng năm
    period: 'MONTHLY',
    // Giờ
    time: '08:00:00',
    // Ngày trong tuần
    weekly_day: '1',
    // Ngày trong tháng
    monthly_day: this.today,
    // Định kỳ trong ngày
    periodicMinute: '20',
  };
  // danh sách Sync_Jobs
  listSyncJob: SyncJobModel[] = [];
  // danh sách Sync_SyncStatus
  listStatus: SyncStatusModel[] = [];
  activeStatus: SyncStatusModel[] = [];
  //
  visible: boolean = false;
  isCreatePage: boolean = true;
  actionFormGroup: FormGroup;
  activeUrl: string;
  taskId: string;
  taskDetail: SyncTaskModel = this.taskService.sampleTask;
  isShowPassword: boolean = false;
  backupFiles = [];
  backupFolders = [];
  selectedBackupFolder: ObjTypeModel;

  constructor(
    public authService: AuthService,
    private taskService: SyncTaskService,
    public toast: ToastrService,
    public translate: TranslateService,
    private backupService: BackupDataService,
    private mainService: MainService
  ) {
    // this.loadData();
    this.loadBackupFolders();
    // this.loadBackupFiles();
  }

  ngOnInit() {
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      description: new FormControl(''),
      syncJob: new FormControl(''),
      syncStatus: new FormControl(''),
    });
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get description() {
    return this.actionFormGroup.get('description');
  }
  get syncJob() {
    return this.actionFormGroup.get('syncJob');
  }
  get syncStatus() {
    return this.actionFormGroup.get('syncStatus');
  }

  submit(callback?: Function) {
    if (this.data.period != 'PERIODIC') {
      if (
        !this.data.time ||
        (this.data.period == 'MONTHLY' && !this.data.monthly_day)
      ) {
        return this.toast.error(
          this.translate.instant('sync-task-datetime-invalid')
        );
      }
    }

    const form = this.actionFormGroup.value;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);
    form.description = Basic.trimAndRemoveDoubleSpace(form.description);

    const data = {
      name: form.name,
      description: form.description,
      repeatType: this.data.period,
      backupFolder: this.selectedBackupFolder,
    } as SyncTaskModel;

    // Tạo mới
    if (!this.taskId) {
      if (data.repeatType == 'MONTHLY') {
        data.execDate = this.data.monthly_day;
        data.daysOfMonth = new Date(
          formatDate(data.execDate, 'yyyy-MM-dd', 'en-US')
        )
          .getDate()
          .toString();
        data.execTime = this.data.time;
      } else if (data.repeatType == 'WEEKLY') {
        data.daysOfWeek = this.selectedWeeklyDate();
        data.execDate = this.today;
        data.execTime = this.data.time;
      } else if (data.repeatType == 'DAILY') {
        data.execDate = this.today;
        data.execTime = this.data.time;
      } else {
        // data.repeatType == 'PERIODIC'
        // TO DO
        data.periodicMinute = this.selectedPeriodicMinute();
        data.execDate = this.today;
        data.execTime = null;
      }

      this.backupService.createBackupConfig(data).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            if (callback instanceof Function) {
              callback();
              return;
            }
            this.toast.success(this.translate.instant('create-success'));
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );

      // Chỉnh sửa
    } else {
      data.id = this.taskId;
      data.statusUpdAt = formatDate(
        new Date(),
        'yyyy-MM-dd hh:mm:ss a',
        'en-US'
      );

      if (data.repeatType == 'MONTHLY') {
        data.execDate = this.data.monthly_day;
        data.daysOfMonth = new Date(
          formatDate(data.execDate, 'yyyy-MM-dd', 'en-US')
        )
          .getDate()
          .toString();
        data.daysOfWeek = null;
        data.execTime = this.data.time;
      } else if (data.repeatType == 'WEEKLY') {
        data.daysOfWeek = this.selectedWeeklyDate();
        data.daysOfMonth = null;
        data.execDate = this.today;
        data.execTime = this.data.time;
      } else if (data.repeatType == 'DAILY') {
        data.daysOfMonth = null;
        data.daysOfWeek = null;
        data.execDate = this.today;
        data.execTime = this.data.time;
      } else {
        data.daysOfMonth = null;
        data.daysOfWeek = null;
        data.execTime = null;
        data.execDate = this.today;
        data.periodicMinute = this.data.periodicMinute;
      }

      this.backupService.updateBackupConfig(data).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            if (callback instanceof Function) {
              callback();
              return;
            }
            this.toast.success(this.translate.instant('update-success'));
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
    }
  }

  loadBackupFolders() {
    this.mainService
      .getListObjTypesByObjClass('BackupFolder', '')
      .subscribe((rs: any) => {
        this.backupFolders = rs?.data ?? [];
        this.loadData();
      });
  }

  // loadBackupFiles() {
  //   this.mainService.loadBackupFiles().subscribe((rs: any) => {
  //     this.backupFiles = rs?.data ?? [];
  //   });
  // }

  downloadBackupFile(fileName: string) {
    if (!fileName) this.toast.error('Tên tập tin không hợp lệ');
    this.mainService.downloadBackupFile(fileName).subscribe(
      (rs) => saveAs(rs, fileName),
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  loadData() {
    this.backupService.getBackupConfig().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.taskDetail = result.data.length > 0 ? result.data[0] : null;
          if (!this.taskDetail) return;

          this.taskId = this.taskDetail.id;
          this.selectedBackupFolder = this.backupFolders.find(
            (bf) => bf.id === this.taskDetail.backupFolder?.id
          );
          // Lâp lại
          this.data.period = this.taskDetail.repeatType;
          if (this.taskDetail.repeatType == 'MONTHLY') {
            // Ngày trong tháng
            this.checkPeriod('MONTHLY');
            this.data.monthly_day = formatDate(
              this.taskDetail.execDate,
              'yyyy-MM-dd HH:mm:ss a',
              'en-US'
            ).slice(0, 10);
            // set giá trị mặc định
            this.data.weekly_day = '1';
            // Thời gian thực thi
            this.data.time = this.taskDetail.execTime;
          } else if (this.taskDetail.repeatType == 'WEEKLY') {
            this.checkPeriod('WEEKLY');
            // set giá trị mặc định
            this.data.monthly_day = this.today;
            // Ngày trong tuần
            this.data.weekly_day = this.taskDetail.daysOfWeek;
            // Thời gian thực thi
            this.data.time = this.taskDetail.execTime;
          } else if (this.taskDetail.repeatType == 'DAILY') {
            this.checkPeriod('DAILY');
            // set giá trị mặc định
            this.data.weekly_day = '1';
            this.data.monthly_day = this.today;
            // Thời gian thực thi
            this.data.time = this.taskDetail.execTime;
          } else {
            this.checkPeriod('PERIODIC');
            // set giá trị mặc định
            this.data.periodicMinute = this.taskDetail.periodicMinute;
            this.data.weekly_day = '1';
            this.data.monthly_day = this.today;
          }

          this.actionFormGroup.setValue({
            name: this.taskDetail.name,
            description: this.taskDetail.description,
            syncJob: this.taskDetail.syncJobId,
            syncStatus: this.taskDetail.syncStatusId,
          });
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  checkPeriod(period: string) {
    if (this.data.period === period) return true;
    else return false;
  }

  onCheckPeriod(period: string) {
    this.data.period = period;
  }

  onChangeWeeklyDate(value) {
    this.data.weekly_day = value;
  }

  selectedWeeklyDate() {
    return this.data.weekly_day;
  }

  selectedTime() {
    return this.data.time;
  }

  onChangeTime(value) {
    this.data.time = value;
  }

  selectedDate() {
    return this.data.monthly_day;
  }

  onChangeDate(value) {
    this.data.monthly_day = value;
  }

  selectedPeriodicMinute() {
    return this.data.periodicMinute;
  }

  onChangePeriodicMinute(value) {
    this.data.periodicMinute = value;
  }

  openModal() {
    this.title = 'backup_data-quick_backup_title';
    this.subTitle = 'backup_data-quick_backup_subtitle';
    this.modalType = 'normal';
    this.backupModal.open(this.data);
  }

  quickBackup() {
    this.backupService
      .quickBackupV2(environment.BACKUP_NAME, this.selectedBackupFolder.code)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          this.backupModal.close();
          if (result.code == 0) {
            const msg = this.translate.instant(
              'backup_data-quick_backup-success-async'
            );
            this.toast.success(msg);
          } else {
            if (!this.authService.checkInvalidResponse(result)) {
              const failedMsg = this.translate.instant(
                'backup_data-quick_backup-failed'
              );
              this.toast.error(failedMsg);
            }
          }
        },
        (error) => {
          this.backupModal.close();
          this.toast.error(error.message);
        },
        () => {
          this.backupModal.close();
        }
      );
  }
}
