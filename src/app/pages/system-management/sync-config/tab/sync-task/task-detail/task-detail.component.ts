import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { SyncTaskModel } from '../../../../shared/models/sync-task.model';
import { SyncTaskService } from '../../../../shared/services/sync-task.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import {formatDate } from '@angular/common';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-task-detail',
    templateUrl: './task-detail.component.html',
    styleUrls: ['./task-detail.component.scss'],
    providers: [DatePipe]
})
export class TaskDetailComponent implements OnInit {

    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    taskId: string;
    taskDetail: SyncTaskModel = this.taskService.sampleTask
    constructor(private taskService: SyncTaskService, private routerService: Router, public toast: ToastrService, 
                public translate: TranslateService, private activatedRoute: ActivatedRoute,
                private datePipe: DatePipe) {
        this.activatedRoute.params.subscribe(params => {
            this.taskId = params.id;
        })
    }

    ngOnInit(): void {
        this.loadData();
    }

    loadData() {
        try {
            this.taskService.getById(this.taskId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    result.data.execDate = formatDate(result.data.execDate, 'yyyy-MM-dd HH:mm:ss a', 'en-US').slice(0,10)
                    result.data.createdAt = formatDate(result.data.createdAt, 'yyyy-MM-dd HH:mm:ss a', 'en-US').slice(0,19)
                    if (result.data.statusUpdAt != ""){
                        result.data.statusUpdAt = formatDate(result.data.statusUpdAt, 'yyyy-MM-dd HH:mm:ss', 'en-US')
                    }
                    if (result.data.startedAt != ""){
                        result.data.startedAt = formatDate(result.data.startedAt, 'yyyy-MM-dd HH:mm:ss', 'en-US')
                    }
                    if (result.data.doneAt != ""){
                        result.data.doneAt = formatDate(result.data.doneAt, 'yyyy-MM-dd HH:mm:ss', 'en-US')
                    }
                    this.taskDetail = result.data;
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    delete() {
        this.title = "sync-config-task-confirmdelete_title";
        this.subTitle = "sync-config-task-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(this.taskId);
    }

    edit() {
        this.routerService.navigate(['system-management/sync-config/task/update', this.taskId], { queryParams: {} });
    }

    submit(event) {
        this.deleteModal.close();
        try {
            this.taskService.delete(event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('sync-config-task-delete_success'));
                    this.back();
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    back() {
        this.routerService.navigate(['system-management/sync-config/task'], { queryParams: {} });
    }
}
