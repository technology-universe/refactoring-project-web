import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { ChemistryService } from '@app/pages/category/shared/services/chemistry.service';
import { ChemistryModel } from '@app/pages/category/shared/models/category.model';
import { ObjTypeModel } from '@app/shared/models/layerlist.model';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

    chemistryId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    chemistryDetail: ChemistryModel;
    listTypes: ObjTypeModel[] = []
    objClass: string = 'Chemistry'

    constructor(public authService: AuthService, public service: ChemistryService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.chemistryId = params.id;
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
            name: new FormControl('', [Validators.required]),
            nameEn: new FormControl('', [Validators.required]),
            hs: new FormControl(''),
            cas: new FormControl('', [Validators.required]),
            chemicalFormula: new FormControl(''),
            type: new FormControl(''),
        });
        this.checkUrl();
        this.getType();
        if (!this.isCreatePage && this.chemistryId) {
            this.loadData();
        }
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    get nameEn() {
        return this.actionFormGroup.get('nameEn');
    }

    get hs() {
        return this.actionFormGroup.get('hs');
    }

    get cas() {
        return this.actionFormGroup.get('cas');
    }

    get chemicalFormula() {
        return this.actionFormGroup.get('chemicalFormula');
    }

    get type() {
        return this.actionFormGroup.get('type');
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
        this.service.getById(this.chemistryId).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.chemistryDetail = result.data;

                this.actionFormGroup.setValue({
                    id: this.chemistryDetail.id,
                    name: this.chemistryDetail.name ? this.chemistryDetail.name : '',
                    nameEn: this.chemistryDetail.nameEn ? this.chemistryDetail.nameEn : '',
                    hs: this.chemistryDetail.hs ? this.chemistryDetail.hs : '',
                    cas: this.chemistryDetail.cas ? this.chemistryDetail.cas : '',
                    chemicalFormula: this.chemistryDetail.chemicalFormula ? this.chemistryDetail.chemicalFormula : '',
                    type: this.chemistryDetail.type ? this.chemistryDetail.type.code : '',
                });
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    back() {
        this.routerService.navigate(['category/industry-and-trade/25'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as ChemistryModel;
        data.name = Basic.trimAndRemoveDoubleSpace(data.name);
        data.nameEn = Basic.trimAndRemoveDoubleSpace(data.nameEn);
        data.hs = Basic.trimAndRemoveDoubleSpace(data.hs);
        data.cas = Basic.trimAndRemoveDoubleSpace(data.cas);
        data.chemicalFormula = Basic.trimAndRemoveDoubleSpace(data.chemicalFormula);

        if (data.id.toString() === '') {
            let reqObjectData = {
                "name": data.name ? data.name : null,
                "nameEn": data.nameEn ? data.nameEn : null,
                "hs": data.hs ? data.hs : null,
                "cas": data.cas ? data.cas : null,
                "chemicalFormula": data.chemicalFormula ? data.chemicalFormula : null,
                "type": {
                    "code": data.type ? data.type : null
                }
            }

            this.service.create(reqObjectData).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("create-success"));
                    this.back()
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        } else {
            let reqObjectData = {
                "id": data.id,
                "name": data.name ? data.name : null,
                "nameEn": data.nameEn ? data.nameEn : null,
                "hs": data.hs ? data.hs : null,
                "cas": data.cas ? data.cas : null,
                "chemicalFormula": data.chemicalFormula ? data.chemicalFormula : null,
                "type": {
                    "code": data.type ? data.type : null
                }
            }
            this.service.update(reqObjectData).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("update-success"));
                    this.back()
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        }
    }

    getType() {
        this.service.objType_list_by_objClass(this.objClass).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listTypes = result.data;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }
}
