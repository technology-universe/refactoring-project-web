import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ExImGoodService } from '../../../shared/services/exim-good.service';
import { ExImGoodModel } from '../../../shared/models/exim-good.model';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';


@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

    eximGoodId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    eximGoodDetail: ExImGoodModel;

    constructor(public service: ExImGoodService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.eximGoodId = params.id;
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
            parentCode: new FormControl(''),
            show: new FormControl('1', [Validators.required])
        });
        this.checkUrl();
        if (!this.isCreatePage && this.eximGoodId) {
            this.loadData();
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

    get parentCode() {
        return this.actionFormGroup.get('parentCode');
    }

    get show() {
        return this.actionFormGroup.get('show');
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
            this.service.getDetail(this.eximGoodId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.eximGoodDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.eximGoodDetail.id,
                        "code": this.eximGoodDetail.code,
                        "name": this.eximGoodDetail.name,
                        "parentCode": this.eximGoodDetail.parentCode,
                        "show": this.eximGoodDetail.show
                    });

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

    back() {
        this.routerService.navigate(['category/industry-and-trade/3'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as ExImGoodModel;

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = {
                    "code": data.code,
                    "name": data.name,
                    "parentCode": data.parentCode,
                    "show": data.show
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.routerService.navigate(['/category/industry-and-trade/3'], {});
                    } else {
                        this.toast.error(result.message);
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

                        this.routerService.navigate(['/category/industry-and-trade/3'], {});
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
    }
}
