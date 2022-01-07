import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { SyncDataModel, SyncTaskModel, SyncStatusModel } from '../../../../shared/models/sync-task.model';
import { SyncTaskService } from '../../../../shared/services/sync-task.service';
import { SyncJobModel } from '@app/pages/system-management/shared/models/sync-job.model';
import { SyncJobService } from '@app/pages/system-management/shared/services/sync-job.service';
import { formatDate } from '@angular/common';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';

@Component({
    selector: 'app-task-create',
    templateUrl: './task-create.component.html',
    styleUrls: ['./task-create.component.scss']
})
export class TaskCreateComponent implements OnInit {
    // create from job tab
    jobById: string

    today: string = formatDate(new Date().toISOString(), 'yyyy-MM-dd', 'en-US')
    data: SyncDataModel = {
        // Hàng ngày, hàng tháng, hàng năm
        period: "MONTHLY",
        // Giờ
        time: "08:00:00",
        // Ngày trong tuần
        weekly_day: "1",
        // Ngày trong tháng
        monthly_day: this.today,
        // Định kỳ trong ngày
        periodicMinute: '20'
    };
    // danh sách Sync_Jobs 
    listSyncJob: SyncJobModel[] = []
    // danh sách Sync_SyncStatus
    listStatus: SyncStatusModel[] = []
    activeStatus: SyncStatusModel[] = []
    //
    isCreatePage: boolean = true;
    actionFormGroup: FormGroup;
    activeUrl: string;
    taskId: string;
    taskDetail: SyncTaskModel = this.taskService.sampleTask
    isShowPassword: boolean = false;

    constructor(public authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute,
        private taskService: SyncTaskService, private jobService: SyncJobService,
        public toast: ToastrService, public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.taskId = params.id;
        })
        this.routerService.events.subscribe((val) => {
            if (val instanceof NavigationEnd) {
                this.activeUrl = val.url;
                if (this.activeUrl.includes("/create")) this.isCreatePage = true;
                else this.isCreatePage = false;
            }
        })
    }

    ngOnInit() {
        this.getListJob()
        this.actionFormGroup = new FormGroup({
            name: new FormControl('', [Validators.required, Validator.TextValidator]),
            description: new FormControl(''),
            syncJob: new FormControl(''),
            syncStatus: new FormControl(''),
        })
        if (this.taskService.createFromJobId == '') {} 
        else {
            this.actionFormGroup.patchValue({
                syncJob: this.taskService.createFromJobId,
            })
        }
        this.checkUrl()

        this.taskService.getListStatus('code', 'asc', '').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                // get status when code = 0 and code = 1
                this.listStatus = result.data.filter(status => status.code < 2)

                if (!this.isCreatePage && this.taskId) {
                    this.loadData()
                }
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
            else this.toast.error(error.statusText);
        })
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

    back() {
        this.routerService.navigate(['system-management/sync-config/task'], { queryParams: {} });
    }

    submit() {
        if (this.data.period != 'PERIODIC') {
            if (!this.data.time) {
                return this.toast.error(this.translate.instant('sync-task-datetime-invalid'))
            }
            else if (this.data.period == "MONTHLY" && !this.data.monthly_day) {
                return this.toast.error(this.translate.instant('sync-task-datetime-invalid'))
            }
        }

        const form = this.actionFormGroup.value;
        form.name = Basic.trimAndRemoveDoubleSpace(form.name)
        form.description = Basic.trimAndRemoveDoubleSpace(form.description)
        // Tạo mới
        if (this.isCreatePage) {
            let data = {
                name: form.name,
                description: form.description,
                syncJobId: form.syncJob,
                syncStatusId: form.syncStatus,
                repeatType: this.data.period,
                // execTime: this.data.time
            } as SyncTaskModel
            if (data.repeatType == "MONTHLY") {
                data.execDate = this.data.monthly_day
                data.daysOfMonth = new Date(formatDate(data.execDate, 'yyyy-MM-dd', 'en-US')).getDate().toString()
                data.execTime = this.data.time
            }
            else if (data.repeatType == "WEEKLY") {
                data.daysOfWeek = this.selectedWeeklyDate()
                data.execDate = this.today
                data.execTime = this.data.time
            }
            else if (data.repeatType == "DAILY") {
                data.execDate = this.today
                data.execTime = this.data.time
            }
            else {
                // data.repeatType == 'PERIODIC'
                // TO DO
                data.periodicMinute = this.selectedPeriodicMinute()
                data.execDate = this.today
                data.execTime = null
            }
            try {
                this.taskService.create(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("sync-config-task-create_success"));
                        this.back();
                    } else {
                        if (!this.actionFormGroup.get('syncJob') || this.actionFormGroup.get('syncJob').value == "") {
                            this.toast.error(this.translate.instant("sync-config-task_jobName_require"));
                        }
                        if (!this.actionFormGroup.get("syncStatus") || this.actionFormGroup.get('syncStatus').value == "") {
                            this.toast.error(this.translate.instant("sync-config-task_statusName_require"))
                        }
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                }, error => {
                    if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                    else this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
            // Chỉnh sửa
        } else {
            if (!this.listStatus.some(s => s.id == form.syncStatus)) {
                form.syncStatus = this.listStatus.find(s => s.code == '1').id
            }
            let data = {
                id: this.taskId,
                name: form.name,
                description: form.description,
                syncJobId: form.syncJob,
                syncStatusId: form.syncStatus,
                repeatType: this.data.period,
                // execTime: this.data.time,
                statusUpdAt: formatDate(new Date(), 'yyyy-MM-dd hh:mm:ss a', 'en-US')
            } as SyncTaskModel

            if (data.repeatType == "MONTHLY") {
                data.execDate = this.data.monthly_day
                data.daysOfMonth = new Date(formatDate(data.execDate, 'yyyy-MM-dd', 'en-US')).getDate().toString()
                data.daysOfWeek = null
                data.execTime = this.data.time
            }
            else if (data.repeatType == "WEEKLY") {
                data.daysOfWeek = this.selectedWeeklyDate()
                data.daysOfMonth = null
                data.execDate = this.today
                data.execTime = this.data.time
            }
            else if (data.repeatType == "DAILY") {
                data.daysOfMonth = null
                data.daysOfWeek = null
                data.execDate = this.today
                data.execTime = this.data.time
            }
            else {
                data.daysOfMonth = null
                data.daysOfWeek = null
                data.execTime = null
                data.execDate = this.today
                data.periodicMinute = this.data.periodicMinute
            }
            try {
                this.taskService.update(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("sync-config-task-update_success"));
                        this.back();
                    } else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                }, error => {
                    if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                    else this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        }

    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadData() {
        try {
            this.taskService.getById(this.taskId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.taskDetail = result.data;
                    // 
                    if (this.taskDetail.syncStatus.code != '0'){
                        let status1 = this.listStatus.find(s => s.code == '1')
                        this.taskDetail.syncStatusId = status1.id
                    }
                    
                    // Lâp lại
                    this.data.period = this.taskDetail.repeatType
                    if (this.taskDetail.repeatType == "MONTHLY") {
                        // Ngày trong tháng
                        this.checkPeriod("MONTHLY")
                        this.data.monthly_day = formatDate(this.taskDetail.execDate, 'yyyy-MM-dd HH:mm:ss a', 'en-US').slice(0,10)
                        // set giá trị mặc định
                        this.data.weekly_day = '1'
                        // Thời gian thực thi
                        this.data.time = this.taskDetail.execTime
                    }
                    else if (this.taskDetail.repeatType == "WEEKLY") {
                        this.checkPeriod("WEEKLY")
                        // set giá trị mặc định
                        this.data.monthly_day = this.today
                        // Ngày trong tuần
                        this.data.weekly_day = this.taskDetail.daysOfWeek
                        // Thời gian thực thi
                        this.data.time = this.taskDetail.execTime
                    }
                    else if (this.taskDetail.repeatType == 'DAILY'){
                        this.checkPeriod("DAILY")
                        // set giá trị mặc định
                        this.data.weekly_day = '1'
                        this.data.monthly_day = this.today
                        // Thời gian thực thi
                        this.data.time = this.taskDetail.execTime
                    }
                    else {
                        this.checkPeriod('PERIODIC')
                        // set giá trị mặc định
                        this.data.periodicMinute = this.taskDetail.periodicMinute
                        this.data.weekly_day = '1'
                        this.data.monthly_day = this.today
                        // Thời gian thực thi
                        this.data.time = this.data.time
                        
                    }
                    this.actionFormGroup.setValue({
                        name: this.taskDetail.name,
                        description: this.taskDetail.description,
                        syncJob: this.taskDetail.syncJobId,
                        syncStatus: this.taskDetail.syncStatusId
                    })
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    getListJob() {
        this.jobService.getList('name', 'asc', '').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listSyncJob = result.data
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
            else this.toast.error(error.statusText);
        })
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
        return this.data.monthly_day
    }

    onChangeDate(value) {
        this.data.monthly_day = value
    }

    selectedPeriodicMinute() {
        return this.data.periodicMinute
    }

    onChangePeriodicMinute(value) {
        this.data.periodicMinute = value
    }
}
