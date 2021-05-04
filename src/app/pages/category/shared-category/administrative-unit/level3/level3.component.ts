import { Component, OnInit, ViewChild, SimpleChanges, Input} from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { DistrictModel, ProvinceModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { Location } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { AdministrativeUnitService } from '../../../shared/services/administrative-unit.service';


@Component({
    selector: 'app-level3',
    templateUrl: './level3.component.html',
    styleUrls: ['./level3.component.scss']
})
export class Level3Component implements OnInit {

    listDistrict: DistrictModel[] = []
    listProvince: ProvinceModel[] = []
    listWard: WardModel[] = []

    //pagination
    page: number = 1;
    pageSize: number = 10;

    districtCode: string
    @Input() searchKey: string

    constructor(private service: AdministrativeUnitService, public toast: ToastrService) { }

    ngOnInit(): void {
        this.getProvince()
    }

    ngOnChanges(changes: SimpleChanges){
        this.getWard(this.districtCode)
    }

    getProvince() {
        this.service.getProvince('code', 'asc', '').subscribe(data => {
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
        this.service.getDistrictWithProviceCode(provinceCode, 'code', 'asc', '').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listDistrict = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    getWard(districtCode: string) {
        this.districtCode = districtCode
        if(this.searchKey){
            this.searchKey = this.searchKey
        }
        else{
            this.searchKey = ''
        }
        this.service.getWardWithDistrictCode(districtCode, 'code', 'asc', this.searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listWard = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }
}
