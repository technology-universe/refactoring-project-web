import { Component, OnInit, ViewChild, } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router'
import { EthnicModel } from '../../shared/models/ethnic.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ReligionService } from '../../shared/services/religion-category.service'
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
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    listReligion: ReligionModel[] = []
    constructor(private router: Router, public toast: ToastrService, private service: ReligionService) { }

    ngOnInit(): void {
        this.getList()
    }

    submit(event) {
        console.log(event)
    }

    getList() {
        this.service.getEthnic().subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listReligion = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

}
