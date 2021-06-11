import { Component, OnInit, Input } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router, ActivatedRoute } from '@angular/router'
import { FileStatusModel } from '../../shared/models/file-status.model';
import { FileStatusService } from '../../shared/services/file-status.service';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';


@Component({
    selector: 'app-file-status',
    templateUrl: './file-status.component.html',
    styleUrls: ['./file-status.component.scss']
})
export class FileStatusComponent implements OnInit {

    //pagination
    page: number
    pageSize: number = 10;
    listFileStatus: FileStatusModel[] = []
    searchKey: string = ""
    sortBy: string = 'code'
    sortOrder: string = 'asc'
    differ: any

    constructor(private router: Router, private service: FileStatusService, public toast: ToastrService,
        private basicService: BasicService, public activatedRoute: ActivatedRoute) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        })
    }

    ngOnInit(): void {
        this.loadData(this.sortBy, this.sortOrder, this.searchKey);
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getList(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listFileStatus = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    loadData(sortBy: string, sortOrder: string, searchKey: string) {
        try {
            this.getList(sortBy, sortOrder, searchKey);
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string']
        this.loadData(this.sortBy, this.sortOrder, this.searchKey);
    }
}
