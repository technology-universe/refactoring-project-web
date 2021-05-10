import { Component, OnInit, ViewChild, } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { SectorService } from '../../../shared/services/sector.service'
import { SectorModel } from '../../../shared/models/sector.model'

@Component({
    selector: 'app-sector',
    templateUrl: './sector.component.html',
    styleUrls: ['./sector.component.scss']
})
export class SectorComponent implements OnInit {

    //pagination
    page: number = 1;
    pageSize: number = 10;

    listSector: SectorModel[] = []
    constructor(private router: Router, public toast: ToastrService, private service: SectorService) { }

    ngOnInit(): void {
        this.getList()
    }

    getList() {
        this.service.getSector().subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listSector = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }
}
