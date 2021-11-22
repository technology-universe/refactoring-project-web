import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LegalDocModel, PromugateAgencyModel } from '@app/pages/category/shared/models/legal-doc.model';
import { LegalDocumentTypeModel } from '@app/pages/category/shared/models/legal-document-type';
import { SectorModel } from '@app/pages/category/shared/models/sector.model';
import { LegalDocService } from '@app/pages/category/shared/services/legal-doc.service';
import { LegalDocumentTypeService } from '@app/pages/category/shared/services/legal-document-type-category.service';
import { PromugateAgencyService } from '@app/pages/category/shared/services/promugate-agency.service';
import { SectorService } from '@app/pages/category/shared/services/sector.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

    _id: string;
    _detail: LegalDocModel;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;

    listLegalDocTypes: LegalDocumentTypeModel[] = []
    listAdmstrProcedSectors: SectorModel[] = []
    listPromugateAgencys: PromugateAgencyModel[] = []

    titleAdmstrProcedSector = 'category-legal-document-admstr-proced-sector-select'
    titleLegalDocType = 'category-legal-document-legal-doc-type-select'
    titlePromugateAgency = 'category-legal-document-promugate-agency-select'
    constructor(public authService: AuthService, public service: LegalDocService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService
        , private legalDocTypeSvc: LegalDocumentTypeService
        , private admstrProcedSectorSvc: SectorService
        , private promugateAgencySvc: PromugateAgencyService) {
        this.activatedRoute.params.subscribe(params => {
            this._id = params.id;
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
            abstract: new FormControl('', [Validators.required]),
            promugateDate: new FormControl('', [Validators.required]),
            effectDate: new FormControl('', [Validators.required]),
            effect: new FormControl(true, [Validators.required]),
            attachedFile: new FormControl(''),
            note: new FormControl('')
        });
        this.getAdmstrProcedSectors()
        this.getLegalDocTypes()
        this.getPromugateAgencys()
        this.checkUrl();
        if (!this.isCreatePage && this._id) {
            this.loadData();
        }
        else {
            this.titleAdmstrProcedSector = 'category-legal-document-admstr-proced-sector-select'
            this.titleLegalDocType = 'category-legal-document-legal-doc-type-select'
            this.titlePromugateAgency = 'category-legal-document-promugate-agency-select'
        }
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('name');
    }

    get abstract() {
        return this.actionFormGroup.get('abstract');
    }

    get promugateDate() {
        return this.actionFormGroup.get('promugateDate');
    }

    get effectDate() {
        return this.actionFormGroup.get('effectDate');
    }

    get effect() {
        return this.actionFormGroup.get('effect');
    }

    get attachedFile() {
        return this.actionFormGroup.get('attachedFile');
    }

    get note() {
        return this.actionFormGroup.get('note');
    }

    get actionFormGroupControl() {
        return this.actionFormGroup.controls;
    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadData() {
        try {
            this.service.read(this._id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this._detail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this._detail.id,
                        "code": this._detail.code,
                        "abstract": this._detail.abstract,
                        "promugateDate": this.formatDate(this._detail.promugateDate),
                        "effectDate": this.formatDate(this._detail.effectDate),
                        "effect": (this._detail.effect == "1") ? true : false,
                        "attachedFile": this._detail.attachedFile ? this._detail.attachedFile : "",
                        "note": this._detail.note ? this._detail.note : "",
                    });
                    this.titleAdmstrProcedSector = this._detail.admstrProcedSector.name
                    this.titleLegalDocType = this._detail.legalDocType.name
                    this.titlePromugateAgency = this._detail.promugateAgency.name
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
        this.routerService.navigate(['category/shared/16/'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as LegalDocModel;
        data.code = Basic.trimAndRemoveDoubleSpace(data.code);
        data.abstract = Basic.trimAndRemoveDoubleSpace(data.abstract)
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = {
                    "code": data.code,
                    "abstract": data.abstract,
                }
                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.back();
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

                        this.routerService.navigate(['/category/shared/15'], {});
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

    getLegalDocTypes() {
        try {
            this.legalDocTypeSvc.getAllLegalDocumentTypes("name", "asc", "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listLegalDocTypes = result.data;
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

    getAdmstrProcedSectors() {
        try {
            this.admstrProcedSectorSvc.getSector("name", "asc", "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listAdmstrProcedSectors = result.data;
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

    getPromugateAgencys() {
        try {
            this.promugateAgencySvc.listPromugateAgencys("name", "asc", "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listPromugateAgencys = result.data;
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

    onSelectType(event) {
        console.log(event)
    }

    onSelectAdmstrProcedSector(event) {
        console.log(event)
    }

    formatDate(date: string){
        const [day, month, year] = date.split('/');
        return `${year}-${month}-${day}`;
    }
}
