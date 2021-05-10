import { Component, OnInit, ViewChild, } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormalityService } from '../../../shared/services/formality.service'
import { FormalityModel } from '../../../shared/models/formality.model';

@Component({
    selector: 'app-formality',
    templateUrl: './formality.component.html',
    styleUrls: ['./formality.component.scss']
})
export class FormalityComponent implements OnInit {

    //pagination
    page: number = 1;
    pageSize: number = 10;

    listFormality: FormalityModel[] = []
    constructor(private router: Router, public toast: ToastrService, private service: FormalityService) { }

    ngOnInit(): void {
        this.getList()
    }

    getList() {
        this.service.getFormality().subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listFormality = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

}
