import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { EconomicCategoryService } from '../../../shared/services/economic-category.service';
import { EconomicModel } from '../../../shared/models/economic-category.model';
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

    economicId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    economicDetail: EconomicModel;

    constructor(public service: EconomicCategoryService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.economicId = params.id;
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
            id1: new FormControl(''),
            id2: new FormControl(''),
            id3: new FormControl(''),
            id4: new FormControl(''),
            id5: new FormControl(''),
            name: new FormControl('', [Validators.required])
        });
        this.checkUrl();
        if (!this.isCreatePage && this.economicId) {
            this.loadData();
        }
    }

    get id1() {
        return this.actionFormGroup.get('id1');
    }

    get id2() {
        return this.actionFormGroup.get('id2');
    }

    get id3() {
        return this.actionFormGroup.get('id3');
    }

    get id4() {
        return this.actionFormGroup.get('id4');
    }

    get id5() {
        return this.actionFormGroup.get('id5');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadData() {
        try {
            this.service.getDetail(this.economicId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.economicDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.economicDetail.id,
                        "id1": this.economicDetail.id1,
                        "id2": this.economicDetail.id2,
                        "id3": this.economicDetail.id3,
                        "id4": this.economicDetail.id4,
                        "id5": this.economicDetail.id5,
                        "name": this.economicDetail.name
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
        this.routerService.navigate(['category/industry-and-trade/1'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as EconomicModel;

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = {
                    "id1": data.id1,
                    "id2": data.id2,
                    "id3": data.id3,
                    "id4": data.id4,
                    "id5": data.id5,
                    "name": data.name
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.routerService.navigate(['/category/industry-and-trade/1'], {});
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

                        this.routerService.navigate(['/category/industry-and-trade/1'], {});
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
