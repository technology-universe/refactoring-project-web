import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { EconomicSectorService } from '../../../shared/services/economic-sector.service';
import { EconomicSectorModel } from '../../../shared/models/economic-sector.model';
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

    listEconomic: EconomicSectorModel[] = [];
    //pagination
    page: number = 1;
    pageSize: number = 10;
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    constructor(public economicSectorService: EconomicSectorService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

    ngOnInit(): void {
        this.loadData();
    }

    loadData() {
        try {
            this.economicSectorService.get_list().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listEconomic = result.data;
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
        this.title = "category-economic-confirmdelete_title";
        this.subTitle = "category-economic-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.economicSectorService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }

        this.deleteModal.close()
        window.location.reload()
    }


}
