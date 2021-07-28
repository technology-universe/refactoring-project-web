import { Component, OnInit, ViewChild, Input, SimpleChanges} from '@angular/core';
import { DistrictModel, ProvinceModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AdministrativeUnitService } from '../../../shared/services/administrative-unit.service';
import { BasicService } from '@core/services/basic/basic.service';
import { Router, ActivatedRoute } from '@angular/router'


@Component({
    selector: 'app-level2',
    templateUrl: './level2.component.html',
    styleUrls: ['./level2.component.scss']
})
export class Level2Component implements OnInit {
    listDistrict: DistrictModel[] = []
    listProvince: ProvinceModel[] = []
    
    //pagination
    page: number = 1;
    pageSize: number = 10;

    provinceCode: string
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
        this.getProvince()
        // this.loadData(this.provinceCode);
    }

    ngOnChanges(changes: SimpleChanges){
        this.loadData(this.provinceCode);
    }

    getProvince() {
        this.service.getProvince('name', 'asc', '').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listProvince = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    getDistrict(code: string) {
        this.provinceCode = code
        this.service.getDistrictWithProviceCode(code, this.sortBy, this.sortOrder, this.searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if(result.code === 0){
                this.listDistrict = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    loadData(provinceCode: string) {
        try {
            // this.changeUrl();
            this.getDistrict(provinceCode);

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
        this.searchKey = $event['search_string'];
        this.getDistrict(this.provinceCode);
    }

}
