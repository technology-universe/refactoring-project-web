import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { StageModel } from '../../shared/models/stage.model';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { formatDate } from '@angular/common';
import * as moment from 'moment';


@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

    stageId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    stageDetail: StageModel;

    constructor(public service: StageService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.stageId = params.id;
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
            fromDate: new FormControl('', [Validators.required]),
            toDate: new FormControl('', [Validators.required])
        });
        this.checkUrl();
        if (!this.isCreatePage && this.stageId) {
            this.loadData();
        }
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('code');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    get fromDate() {
        return this.actionFormGroup.get('fromDate');
    }

    get toDate() {
        return this.actionFormGroup.get('toDate');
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
            this.service.getDetail(this.stageId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.stageDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.stageDetail.id,
                        "code": this.stageDetail.code,
                        "name": this.stageDetail.name,
                        "fromDate": formatDate(this.stageDetail.fromDate, 'yyyy-MM-dd', 'en-US'),
                        "toDate": formatDate(this.stageDetail.toDate, 'yyyy-MM-dd', 'en-US')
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
        this.routerService.navigate(['/zoning-management/stage'], { queryParams: {} });
    }

    submit() {
        let from = this.actionFormGroup.controls.fromDate.value;
        let to = this.actionFormGroup.controls.toDate.value;
        if (from > to) {
            return this.toast.error(this.translate.instant('zoning-management-stage-date-invalid'))
        }
        const form = this.actionFormGroup.value;
        let data = form as StageModel;

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = {
                    "code": data.code,
                    "name": data.name,
                    "fromDate": data.fromDate,
                    "toDate": data.toDate,
                }
                console.log(reqObjectData)
                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    console.log(result)
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.routerService.navigate(['/zoning-management/stage'], {});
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

                        this.routerService.navigate(['/zoning-management/stage'], {});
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
