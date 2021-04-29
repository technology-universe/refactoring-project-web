import { Component, OnInit, ViewChild, } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router'
import { EthnicModel } from '../../shared/models/ethnic.model';
import { EthnicService } from '../../shared/services/ethnic.service';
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

    listEthnic: EthnicModel[] = []

    constructor(private router: Router, private service: EthnicService, public toast: ToastrService) { }

    ngOnInit(): void {
        this.getList()
    }

    submit(event) {
        console.log(event)
    }

    getList(){
        // this.service.getEthnic('code', '', '').subscribe(data=>{
        //     let result = data as ApiReturnModel
        //     if (result.code === 0) {
        //         this.listEthnic = result['data']
        //     }
        //     else {
        //         this.toast.error(result.message);
        //     }
        // })
        this.loadData('code', '', '')
    }
    loadData(sortBy: string, sortOrder: string, searchKey: string){
        this.service.getEthnic(sortBy, sortOrder, searchKey).subscribe(data=>{
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listEthnic = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }
    search($event){
        this.loadData('code', '', $event.search_string)
    }
}
