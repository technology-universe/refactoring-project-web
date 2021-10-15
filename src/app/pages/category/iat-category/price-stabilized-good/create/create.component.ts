import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PriceStabilizedGoodService } from '../../../shared/services/price-stabilized-good.service';
import { PriceStabilizedGoodModel } from '../../../shared/models/price-stabilized-good.model';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';


@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

    priceStabilizedGoodId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    priceStabilizedGoodDetail: PriceStabilizedGoodModel;
    isShow: boolean;
    showValue: string;

    constructor(public authService: AuthService, public service: PriceStabilizedGoodService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.priceStabilizedGoodId = params.id;
        })
        this.routerService.events.subscribe((val) => {
            if (val instanceof NavigationEnd) {
                this.activeUrl = val.url;
                if (this.activeUrl.includes("/create")) this.isCreatePage = true;
                else this.isCreatePage = false;
            }
        })
    }

    ngOnInit(): void {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            name: new FormControl('', [Validators.required]),
        });
        this.checkUrl();
        if (!this.isCreatePage && this.priceStabilizedGoodId) {
            this.loadData();
        }
        else {
            this.showValue = '1';
            this.isShow = true;
        }
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('name');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadData() {
        try {
            this.service.getDetail(this.priceStabilizedGoodId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.priceStabilizedGoodDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.priceStabilizedGoodDetail.id,
                        "code": this.priceStabilizedGoodDetail.code,
                        "name": this.priceStabilizedGoodDetail.name,
                    });
                    this.showValue = this.priceStabilizedGoodDetail.show
                    if (this.showValue == '0') {
                        this.isShow = false;
                    }
                    else {
                        this.isShow = true
                    }

                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    back() {
        this.routerService.navigate(['category/industry-and-trade/8'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as PriceStabilizedGoodModel;
        data.show = this.showValue
        data.code = data.code.trim().replace(/ +/g, ' ');
        data.name = data.name.trim().replace(/ +/g, ' ');

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = {
                    "code": data.code,
                    "name": data.name,
                    "show": data.show
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.routerService.navigate(['/category/industry-and-trade/8'], {});
                    } else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        } else {
            // Cập nhật
            try {
                this.service.update(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("update-success"));

                        this.routerService.navigate(['/category/industry-and-trade/8'], {});
                    } else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        }
    }

    toggleShow() {
        this.isShow = !this.isShow;
        if (this.isShow == true) {
            this.showValue = '1';
        }
        else {
            this.showValue = '0';
        }
    }
}
