import { Component, OnInit, ViewChild, Input, SimpleChanges} from '@angular/core';
import { DistrictModel, ProvinceModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AdministrativeUnitService } from '../../../shared/services/administrative-unit.service';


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
    @Input() searchKey: string

    constructor(private service: AdministrativeUnitService, public toast: ToastrService) { }

    ngOnInit(): void {
        this.getProvince()
    }

    ngOnChanges(changes: SimpleChanges){
        this.getDistrict(this.provinceCode)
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

    getDistrict(code: string) {
        this.provinceCode = code
        if(this.searchKey){
            this.searchKey = this.searchKey
        }
        else{
            this.searchKey = ''
        }
        this.service.getDistrictWithProviceCode(code, 'code', 'asc', this.searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if(result.code === 0){
                this.listDistrict = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

}
