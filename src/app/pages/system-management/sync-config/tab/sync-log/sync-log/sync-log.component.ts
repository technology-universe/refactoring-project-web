import { Component, OnInit, ViewChild } from '@angular/core';
import { SyncLogService } from '../../../../shared/services/sync-log.service';
import { SyncLogModel } from '../../../../shared/models/sync-log.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-sync-log',
  templateUrl: './sync-log.component.html',
  styleUrls: ['./sync-log.component.scss']
})
export class SyncLogComponent implements OnInit {

    logs: SyncLogModel[] = []
    //pagination
    page: number
    pageSize: number = 10;
    searchKey: string = ""
    sortBy: string = 'createdAt'
    sortOrder: string = 'desc'
    differ: any
    @ViewChild(ConfirmModalComponent) deleteModal;

    title: string;
    subTitle: string;
    modalType: string;


    constructor(private router: Router, private service: SyncLogService, public toast: ToastrService,
        public activatedRoute: ActivatedRoute, public translate: TranslateService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sort ? data.sort : "desc";
            this.sortBy = data.sortBy ? data.sortBy : "createdAt";
        })
    }

    ngOnInit(): void {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getList(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.logs = result['data']
                console.log(this.logs)
            }
            else {
                this.toast.error(result.message);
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
}
