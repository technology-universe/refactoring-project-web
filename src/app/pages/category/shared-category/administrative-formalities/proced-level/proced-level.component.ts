import { Component, OnInit, ViewChild, Input, SimpleChange } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AdmstrProcedLevelService } from '../../../shared/services/admstr-proced-level.service'
import { AdmstrProcedLevelModel } from '../../../shared/models/admstr-proced-level.model'
import { BasicService } from '@core/services/basic/basic.service';
import { Router, ActivatedRoute } from '@angular/router'
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
    selector: 'app-proced-level',
    templateUrl: './proced-level.component.html',
    styleUrls: ['./proced-level.component.scss']
})
export class ProcedLevelComponent implements OnInit {

    //pagination
    page: number = 1;
    pageSize: number = 10;

    listLevel: AdmstrProcedLevelModel[] = []
    searchKey: string = "";

    sortBy: string = 'code'
    sortOrder: string = 'asc'
    constructor(public authService: AuthService, private routerService: Router, private service: AdmstrProcedLevelService, public toast: ToastrService,
        private basicService: BasicService, public activatedRoute: ActivatedRoute) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        })
    }

    ngOnInit(): void {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    ngOnChanges(changes: SimpleChange) {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getList(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listLevel = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        this.getList(sortBy, sortOrder, searchKey);
    }

    changeUrl() {
        // let currentUrl = window.location.pathname;
        // let data = [{
        //     key: "page",
        //     value: this.page
        // }, {
        //     key: "sort",
        //     value: this.sortOrder
        // }, {
        //     key: "sortBy",
        //     value: this.sortBy
        // }, {
        //     key: "searchKey",
        //     value: this.searchKey
        // }] as ChangeURLModel[];
        // this.basicService.replaceUrlParams(currentUrl, data);
    
        this.routerService.navigate(
            [],  // Remain on current route
            {
              relativeTo: this.activatedRoute,
              queryParams: {
                page: this.page,
                sort: this.sortOrder,
                sortBy: this.sortBy,
                searchKey: this.searchKey
              },
              queryParamsHandling: 'merge'  // Merge new params with existing params
            })
    }
    search($event) {
        this.page = 1
        this.searchKey = $event['search_string'];
        
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

}
