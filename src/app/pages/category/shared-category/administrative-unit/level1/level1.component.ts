import { Component, Input, OnInit, SimpleChange } from '@angular/core';
import { ProvinceModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AdministrativeUnitService } from '../../../shared/services/administrative-unit.service';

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

    @Input() searchKey: string

    constructor(private service: AdministrativeUnitService, public toast: ToastrService) {
        
     }

    ngOnInit(): void {
        this.getProvince('code', 'asc', this.searchKey)
        
    }

    ngOnChanges(changes: SimpleChange){
        this.getProvince('code', 'asc', changes['searchKey'].currentValue)
    }

    getProvince(sortBy: string, sortOrder: string, searchKey: string){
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

}
