import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { PriceStabilizedGoodModel } from '@app/pages/category/shared/models/price-stabilized-good.model';
import { PriceStabilizedGoodService } from '@app/pages/category/shared/services/price-stabilized-good.service';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
    selector: 'app-hide',
    templateUrl: './hide.component.html',
    styleUrls: ['./hide.component.scss']
})
export class HideComponent implements OnInit {

    priceStabilized: PriceStabilizedGoodModel[] = [];

    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";
    sortBy: string = '';
    sortOrder: string = '';

    selectedNodes: any = []

    objClass: string = 'PriceStabilizedGoods'
    listHide = []

    constructor(public authService: AuthService, private router: Router, private priceStabilizedService: PriceStabilizedGoodService,
        public toast: ToastrService, private routerService: Router, public translate: TranslateService,
        private hideCateSvc: HideCategoryService) { }

    ngOnInit(): void {
        this.loadData();
    }

    loadData() {
        try {
            this.priceStabilizedService.getList('code', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.priceStabilized = result.data;

                    this.loadCheckbox()
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    loadCheckbox() {
        try {
            this.priceStabilizedService.getListHide(this.priceStabilizedService.userId, 'code', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.selectedNodes = result.data;
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    back() {
        this.routerService.navigate(['category/industry-and-trade/8'], { queryParams: {} });
    }

    hide() {
        this.listHide = []
        // chọn checkbox
        if (this.selectedNodes.length > 0) {
            this.selectedNodes.forEach(node => {
                let reqObjectData = {
                    userId: this.hideCateSvc.userId,
                    objectId: node.id,
                    objClass: this.objClass
                }
                this.listHide.push(reqObjectData)
            })
        }
        else { }
        // 1. Xóa
        this.hideCateSvc.delete(this.hideCateSvc.userId, this.objClass).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                // tạo mới
                this.hideCateSvc.create(this.listHide).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("hide-success"));
                    }
                    else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                    this.routerService.navigate(['category/industry-and-trade/8'], { queryParams: {} });
                })
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

}
