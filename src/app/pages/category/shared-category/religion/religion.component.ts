import { Component, OnInit, Input, } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router, ActivatedRoute } from '@angular/router'
import { EthnicModel } from '../../shared/models/ethnic.model';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ReligionService } from '../../shared/services/religion.service'
import { ReligionModel } from '../../shared/models/religion.model';
import { BasicService } from '@core/services/basic/basic.service';

@Component({
    selector: 'app-religion',
    templateUrl: './religion.component.html',
    styleUrls: ['./religion.component.scss']
})
export class ReligionComponent implements OnInit {

    //pagination
    page: number
    pageSize: number = 10;

    listReligion: ReligionModel[] = []
    searchKey: string = ""
    sortBy: string = 'code'
    sortOrder: string = 'asc'

    constructor(private router: Router, private service: ReligionService, public toast: ToastrService,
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

    getReligion(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getReligion(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listReligion = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    search($event) {
        this.page = 1
        this.searchKey = $event.search_string
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    // ngOnChanges() {
    //     this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    // }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        try {
            this.changeUrl();
            this.getReligion(sortBy, sortOrder, searchKey);

        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    changeUrl() {
        let currentUrl = window.location.pathname;
        let data = [{
            key: "page",
            value: this.page
        }, {
            key: "sort",
            value: this.sortOrder
        }, {
            key: "sortBy",
            value: this.sortBy
        }, {
            key: "searchKey",
            value: this.searchKey
        }] as ChangeURLModel[];
        this.basicService.replaceUrlParams(currentUrl, data);
    }

    changePage($event) {
        this.page = $event as number;
        this.changeUrl()
    }
}
