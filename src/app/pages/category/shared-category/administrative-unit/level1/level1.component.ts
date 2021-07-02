import { Component, Input, OnInit, SimpleChange } from '@angular/core';
import { ProvinceModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AdministrativeUnitService } from '../../../shared/services/administrative-unit.service';
import { BasicService } from '@core/services/basic/basic.service';
import { Router, ActivatedRoute } from '@angular/router'

@Component({
    selector: 'app-level1',
    templateUrl: './level1.component.html',
    styleUrls: ['./level1.component.scss']
})
export class Level1Component implements OnInit {
    listProvince: ProvinceModel[] = []

    //pagination
    page: number = 1;
    pageSize: number = 10;

    searchKey: string

    sortBy: string = 'code'
    sortOrder: string = 'asc'

    constructor(private router: Router, private service: AdministrativeUnitService, public toast: ToastrService,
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

    getProvince(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getProvince(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listProvince = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        try {
            // this.changeUrl();
            this.getProvince(sortBy, sortOrder, searchKey);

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

    search($event) {
        this.page = 1
        this.searchKey = $event.target.value;
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

}
