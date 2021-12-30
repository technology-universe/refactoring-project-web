import { Component, OnInit, ViewChild } from '@angular/core';
import { SyncTaskService } from '../../../shared/services/sync-task.service';
import { SyncTaskModel } from '../../../shared/models/sync-task.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { formatDate } from '@angular/common';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
    selector: 'app-sync-task',
    templateUrl: './sync-task.component.html',
    styleUrls: ['./sync-task.component.scss']
})
export class SyncTaskComponent implements OnInit {

    tasks: SyncTaskModel[] = []

    //pagination
    page: number
    pageSize: number = 10;
    searchKey: string = ""
    sortBy: string = 'statusUpdAt'
    sortOrder: string = 'desc'
    differ: any
    @ViewChild(ConfirmModalComponent) deleteModal;

    title: string;
    subTitle: string;
    modalType: string;

    constructor(public authService: AuthService, private router: Router, private service: SyncTaskService, public toast: ToastrService,
        public activatedRoute: ActivatedRoute, public translate: TranslateService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sort ? data.sort : "desc";
            this.sortBy = data.sortBy ? data.sortBy : "statusUpdAt";
        })
    }

    ngOnInit(): void {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getList(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.tasks = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
            else this.toast.error(error.statusText);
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
        this.router.navigate(['system-management/sync-config/task/detail', id], { queryParams: {} });
    }

    create(): void {
        this.service.createFromJobId = ''
        this.router.navigate(['system-management/sync-config/task/create'], { queryParams: {} });
    }

    update(id: string): void {
        this.router.navigate(['system-management/sync-config/task/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "sync-config-task-confirmdelete_title";
        this.subTitle = "sync-config-task-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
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

}
