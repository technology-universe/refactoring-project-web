import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ProductSectorService } from '../../../shared/services/product-sector.service';
import { ProductSectorModel } from '../../../shared/models/product-sector';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

    listProductSector: ProductSectorModel[] = [];
    //pagination
    page: number = 1;
    pageSize: number = 10;
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    constructor(public productSectorService: ProductSectorService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

    ngOnInit(): void {
        this.loadData();
    }

    loadData() {
        try {
            this.productSectorService.get_list().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listProductSector = result.data;
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/1/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/1/update', id], { queryParams: {} });
    }

    delete(id: string) {

    }

    submit($event) {

    }

}
