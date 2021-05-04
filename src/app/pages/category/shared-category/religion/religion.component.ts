import { Component, OnInit, ViewChild, } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router'
import { EthnicModel } from '../../shared/models/ethnic.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ReligionService } from '../../shared/services/religion.service'
import { ReligionModel } from '../../shared/models/religion.model';

@Component({
    selector: 'app-religion',
    templateUrl: './religion.component.html',
    styleUrls: ['./religion.component.scss']
})
export class ReligionComponent implements OnInit {

    //pagination
    page: number = 1;
    pageSize: number = 10;

    listReligion: ReligionModel[] = []
    searchKey: string = ''
    constructor(private router: Router, public toast: ToastrService, private service: ReligionService) { }

    ngOnInit(): void {
        this.getReligion('code', 'asc', this.searchKey)
    }

    submit(event) {
        console.log(event)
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

    search($event){
        this.searchKey = $event.search_string
        this.getReligion('code', 'asc', $event.search_string)
    }


}
