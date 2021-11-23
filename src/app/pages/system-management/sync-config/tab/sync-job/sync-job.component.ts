import { Component, OnInit, ViewChild } from '@angular/core';
import { SyncJobService } from '../../../shared/services/sync-job.service';
import { SyncJobModel } from '../../../shared/models/sync-job.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { SyncTaskModel } from '../../../shared/models/sync-task.model';
import { SyncTaskService } from '../../../shared/services/sync-task.service';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
    selector: 'app-sync-job',
    templateUrl: './sync-job.component.html',
    styleUrls: ['./sync-job.component.scss']
})
export class SyncJobComponent implements OnInit {

    jobs: SyncJobModel[] = []
    tasks = []
    //pagination
    page: number
    pageSize: number = 10;
    searchKey: string = ""
    sortBy: string = 'name'
    sortOrder: string = 'asc'
    differ: any
    @ViewChild(ConfirmModalComponent) deleteModal;

    title: string;
    subTitle: string;
    modalType: string;


    constructor(public authService: AuthService, private router: Router, private service: SyncJobService, public toast: ToastrService,
        public activatedRoute: ActivatedRoute, public translate: TranslateService,
        private taskService: SyncTaskService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "name";
        })
    }

    ngOnInit(): void {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
        this.getListTask()
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getList(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.jobs = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        try {
            this.getList(sortBy, sortOrder, searchKey);
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string']
        
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    detail(id: string): void {
        this.router.navigate(['system-management/sync-config/job/detail', id], { queryParams: {} });
    }

    create(): void {
        this.router.navigate(['system-management/sync-config/job/create'], { queryParams: {} });
    }

    update(id: string): void {
        this.router.navigate(['system-management/sync-config/job/update', id], { queryParams: {} });
    }

    delete(id: string) {
        if (this.tasks.includes(id)) {
            this.toast.error(this.translate.instant('sync-config-job-cannot-delete'));
        }
        else {
            this.title = "sync-config-job-confirmdelete_title";
            this.subTitle = "sync-config-job-confirmdelete_subtitle";
            this.modalType = "delete";
            this.deleteModal.open(id);
        }
    }

    submit(event) {
        this.deleteModal.close();
        try {
            this.service.delete(event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('sync-config-task-delete_success'));
                    this.loadData(this.sortOrder, this.sortBy, this.searchKey);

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

    getListTask() {
        try {
            this.taskService.getList('name', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel
                this.tasks = []
                if (result.code === 0) {
                    result.data.forEach(element => {
                        this.tasks.push(element.syncJobId.toString())
                    });
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message)
                }
            })
        } catch (error) {
            this.toast.error(error.statusText)
        }
    }

    taskCreate(id: string){
        this.taskService.createFromJobId = id
        this.router.navigate(['system-management/sync-config/task/create'], { queryParams: {} })
    }
}
