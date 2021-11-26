import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { SyncJobModel } from '../../../../shared/models/sync-job.model';
import { SyncJobService } from '../../../../shared/services/sync-job.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
@Component({
    selector: 'app-job-create',
    templateUrl: './job-create.component.html',
    styleUrls: ['./job-create.component.scss']
})
export class JobCreateComponent implements OnInit {

    listObjClass = []
    isCreatePage: boolean = true;
    actionFormGroup: FormGroup;
    activeUrl: string;
    jobId: string;
    jobDetail: SyncJobModel = this.jobService.sampleJob
    isShowPassword: boolean = false;

    constructor(public authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, private jobService: SyncJobService,
        public toast: ToastrService, public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.jobId = params.id;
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
        this.getObjClass()
        this.actionFormGroup = new FormGroup({
            name: new FormControl('', [Validators.required]),
            description: new FormControl('', [Validators.required]),
            objClass: new FormControl('', [Validators.required]),
            syncURL: new FormControl('', [Validators.required, Validator.UrlValidator]),
            // apiMain: new FormControl('', [Validators.required, Validator.UrlValidator])
        })
        this.checkUrl()
        if (!this.isCreatePage && this.jobId) this.loadData();
    }

    get name() {
        return this.actionFormGroup.get('name');
    }
    get description() {
        return this.actionFormGroup.get('description');
    }
    get objClass() {
        return this.actionFormGroup.get('objClass');
    }
    get syncURL() {
        return this.actionFormGroup.get('syncURL');
    }

    // get apiMain(){
    //     return this.actionFormGroup.get('apiMain')
    // }

    back() {
        this.routerService.navigate(['system-management/sync-config/job'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        form.name = form.name.trim().replace(/ +/g, ' ');
        form.description = form.description.trim().replace(/ +/g, ' ');
        form.syncURL = form.syncURL.trim().replace(/ +/g, ' ');
        // form.apiMain = form.apiMain.trim().replace(/ +/g, ' ');

        if (this.isCreatePage) {
            let data = {
                name: form.name,
                description: form.description,
                objClass: form.objClass,
                syncURL: form.syncURL,
                // apiMain: form.apiMain
            } as SyncJobModel;
            try {
                this.jobService.create(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("sync-config-job-create_success"));
                        this.back();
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
        } else {
            let data = {
                id: this.jobId,
                name: form.name,
                description: form.description,
                objClass: form.objClass,
                syncURL: form.syncURL,
                // apiMain: form.apiMain
            } as SyncJobModel;
            try {
                this.jobService.update(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("sync-config-job-update_success"));
                        this.back();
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
    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadData() {
        try {
            this.jobService.getById(this.jobId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    if (!result.data.description){
                        result.data.description = ''
                    }
                    this.jobDetail = result.data
                    this.actionFormGroup.setValue({
                        name: this.jobDetail.name,
                        description: this.jobDetail.description,
                        objClass: this.jobDetail.objClass,
                        syncURL: this.jobDetail.syncURL,
                        // apiMain: this.jobDetail.apiMain
                    })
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

    getObjClass(){
        this.jobService.getObjClass().subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listObjClass = result.data
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }
}
