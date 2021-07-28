import { Component, OnInit, ViewChild, SimpleChanges, Input} from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { DistrictModel, ProvinceModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { ApiReturnModel,ChangeURLModel } from '@shared/models/global.model';
import { Location } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { AdministrativeUnitService } from '../../../shared/services/administrative-unit.service';
import { BasicService } from '@core/services/basic/basic.service';


@Component({
    selector: 'app-level3',
    templateUrl: './level3.component.html',
    styleUrls: ['./level3.component.scss']
})
export class Level3Component implements OnInit {

    opSelect: any
    listDistrict: DistrictModel[] = []
    listProvince: ProvinceModel[] = []
    listWard: WardModel[] = []

    //pagination
    page: number = 1;
    pageSize: number = 10;

    districtCode: string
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
    }

    ngOnChanges(changes: SimpleChanges){
        this.getWard(this.districtCode)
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

    getDistrict(provinceCode: string) {
        this.service.getDistrictWithProviceCode(provinceCode, 'name', 'asc', '').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listDistrict = result['data']
                this.listWard = [] // Clear table khi chọn mới Tỉnh/thành phố
                this.opSelect = ""
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    getWard(districtCode: string) {
        this.districtCode = districtCode
        this.service.getWardWithDistrictCode(districtCode, this.sortBy, this.sortOrder, this.searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listWard = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    loadData(districtCode: string) {
        try {
            // this.changeUrl();
            this.getWard(districtCode);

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
        this.getWard(this.districtCode);
    }

}
