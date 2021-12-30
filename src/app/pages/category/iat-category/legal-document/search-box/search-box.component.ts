import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { department, formOfSubm } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';
import { AdmstrProcedSectorService } from '@app/pages/category/shared/services/admstr-proced-sector.service';
import { LegalDocService } from '@app/pages/category/shared/services/legal-doc.service';
import { PromulgateAgencyService } from '@app/pages/category/shared/services/promulgate-agency.service';
import { LegalDocumentTypeService } from '@app/pages/category/shared/services/legal-document-type-category.service';


@Component({
    selector: 'legal-doc-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['./search-box.component.scss']
})
export class SearchBoxComponent implements OnInit {

    actionFormGroup: FormGroup;
    listLegalDocTypes: any[] = [];
    listPromulgateAgencys: any[] = [];
    listAdmstrProcedSectors: any[] = [];
    listDocumentScope: any[] = [];
    listDocFormTypes: any[] = [];
    isHidden: boolean;
    @Output() submitDataOut = new EventEmitter<object>();
    constructor(
        public authService: AuthService,
        public toast: ToastrService,
        private admstrProcedSectorSvc: AdmstrProcedSectorService,
        public translate: TranslateService,
        private legalDocSvc: LegalDocService,
        private promulgateAgencySvc: PromulgateAgencyService,
        private legalDocTypeSvc: LegalDocumentTypeService
    ) {
        this.actionFormGroup = new FormGroup({
            documentScope: new FormControl(''),
            legalDocType: new FormControl(''),
            docFormType: new FormControl(''),
            promulgateAgency: new FormControl(''),
            admstrProcedSector: new FormControl('')
        });
    }

    ngOnInit(): void {
        this.getDocumentFormTypeList()
        this.getDocumentScopeList()
        this.getPromugateAgencys()
        this.getListLegalDocTypes()
        this.getListAdmstrProcedSector();
    }

    get documentScope() {
        return this.actionFormGroup.get('documentScope');
    }
    get legalDocType() {
        return this.actionFormGroup.get('legalDocType');
    }
    get docFormType() {
        return this.actionFormGroup.get('docFormType');
    }
    get promulgateAgency() {
        return this.actionFormGroup.get('promulgateAgency');
    }
    get admstrProcedSector() {
        return this.actionFormGroup.get('admstrProcedSector');
    }

    getDocumentScopeList() {
        try {
            this.legalDocSvc.objType_list_by_objClass("DocumentScope").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDocumentScope = result.data;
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

    getDocumentFormTypeList() {
        try {
            this.legalDocSvc.objType_list_by_objClass("DocFormType").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDocFormTypes = result.data;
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

    getPromugateAgencys() {
        try {
            this.promulgateAgencySvc.listPromulgateAgencys("name", "asc", "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listPromulgateAgencys = result.data;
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

    getListAdmstrProcedSector() {
        try {
            this.admstrProcedSectorSvc.getAdmstrProcedSector("name", "asc", "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listAdmstrProcedSectors = result.data;
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") {
                    this.toast.error(this.translate.instant("globle_system_error"))
                }
                else this.toast.error(error.statusText);

            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    getListLegalDocTypes() {
        try {
            this.legalDocTypeSvc.getAllLegalDocumentTypes("name", "asc", "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listLegalDocTypes = result.data;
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

    clickLink() {
        let form = this.actionFormGroup.value;
        this.submitDataOut.emit(form);
    }
}
