import { Component, OnInit, ViewChild, } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router'
import { EthnicModel } from '../../shared/models/ethnic.model';
import { EthnicService } from '../../shared/services/ethnic-category.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-ethnic',
    templateUrl: './ethnic.component.html',
    styleUrls: ['./ethnic.component.scss']
})
export class EthnicComponent implements OnInit {

    //pagination
    page: number = 1;
    pageSize: number = 10;
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    listEthnic: EthnicModel[] = []

    constructor(private router: Router, private service: EthnicService, public toast: ToastrService) { }

    ngOnInit(): void {
        this.getList()
    }

    submit(event) {
        console.log(event)
    }

    getList(){
        this.service.getEthnic().subscribe(data=>{
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listEthnic = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

}
