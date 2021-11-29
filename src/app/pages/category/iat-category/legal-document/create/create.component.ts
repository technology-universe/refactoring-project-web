import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AdmstrProcedSectorModel } from '@app/pages/category/shared/models/admstr-proced-sector.model';
import { LegalDocModel, PromugateAgencyModel } from '@app/pages/category/shared/models/legal-doc.model';
import { LegalDocumentTypeModel } from '@app/pages/category/shared/models/legal-document-type';
import { AdmstrProcedSectorService } from '@app/pages/category/shared/services/admstr-proced-sector.service';
import { LegalDocService } from '@app/pages/category/shared/services/legal-doc.service';
import { LegalDocumentTypeService } from '@app/pages/category/shared/services/legal-document-type-category.service';
import { PromugateAgencyService } from '@app/pages/category/shared/services/promugate-agency.service';
import { FileUploadService } from '@app/pages/zoning-management/shared/services/file-upload.service';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { FileSizeType } from '@app/shared/enums/fileSizeType';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjTypeModel } from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ViewFileComponent } from '../view-file/view-file.component';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
    @ViewChild(FileUploadComponent) uploadFileModal;
    @ViewChild(ViewFileComponent) viewFileModal;

    _id: string;
    _detail: LegalDocModel;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    defaultEffect: boolean

    listLegalDocTypes: LegalDocumentTypeModel[] = []
    listAdmstrProcedSectors: AdmstrProcedSectorModel[] = []
    listPromugateAgencys: PromugateAgencyModel[] = []

    titleAdmstrProcedSector = 'category-legal-document-admstr-proced-sector-select'
    titleLegalDocType = 'category-legal-document-legal-doc-type-select'
    titlePromugateAgency = 'category-legal-document-promugate-agency-select'
    titleDocumentScope = 'category-legal-document-scope-select'
    selectedLegalDocType: any
    selectedPromugateAgency: any
    selectedAdmstrProcedSector: any
    selectedDocumentScope: any
    fileUpload: any;
    downloadFileURI: string
    listDocumentScope: ObjTypeModel[] = []
    constructor(public authService: AuthService, public service: LegalDocService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService
        , private legalDocTypeSvc: LegalDocumentTypeService
        , private admstrProcedSectorSvc: AdmstrProcedSectorService
        , private promugateAgencySvc: PromugateAgencyService
        , private fileUploadService: FileUploadService) {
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
        this.getLegalDocTypes()
        this.getPromugateAgencys()
        this.getDocumentScopeList()
        this.checkUrl();
        if (!this.isCreatePage && this._id) {
            this.loadData();
        }
        else {
            this.defaultEffect = true
            this.titleAdmstrProcedSector = 'category-legal-document-admstr-proced-sector-select'
            this.titleLegalDocType = 'category-legal-document-legal-doc-type-select'
            this.titlePromugateAgency = 'category-legal-document-promugate-agency-select'
        }
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            abstract: new FormControl('', [Validators.required]),
            promugateDate: new FormControl('', [Validators.required]),
            effectDate: new FormControl('', [Validators.required]),
            effect: new FormControl(this.defaultEffect, [Validators.required]),
            attachedFile: new FormControl(''),
            note: new FormControl('')
        });
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('code');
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
                    this.titleDocumentScope = this._detail.scope.name
                    if (this._detail.scope.code == "ADMSTRPROCED") {
                        this.titleAdmstrProcedSector = this._detail.admstrProcedSector.name
                    }
                    else {
                        this.titleAdmstrProcedSector = this._detail.kindMission.name
                    }
                    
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
        this.routerService.navigate(['category/industry-and-trade/21/'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as LegalDocModel;
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                let reqObjectData = {
                    "code": Basic.trimAndRemoveDoubleSpace(data.code),
                    "abstract": Basic.trimAndRemoveDoubleSpace(data.abstract),
                    "promugateAgency": {
                        id: this.selectedPromugateAgency.id
                    },
                    "promugateDate": data.promugateDate,
                    "effectDate": data.effectDate,
                    "scope": {
                        code: this.selectedDocumentScope.data.code
                    },
                    "kindMission": {
                        code: (this.selectedAdmstrProcedSector && this.selectedDocumentScope.data.code == "MISSION") ? this.selectedAdmstrProcedSector.data.code : null
                    },
                    "admstrProcedSector": {
                        id: (this.selectedAdmstrProcedSector && this.selectedDocumentScope.data.code == "ADMSTRPROCED") ? this.selectedAdmstrProcedSector.id : null
                    },
                    "legalDocType": {
                        id: this.selectedLegalDocType.id
                    },
                    "attachedFile": data.attachedFile ? Basic.trimAndRemoveDoubleSpace(data.attachedFile) : null,
                    "effect": form.effect == true ? '1' : '0',
                    "note": data.note ? Basic.trimAndRemoveDoubleSpace(data.note) : null,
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
                let reqObjectData = {
                    "id": data.id,
                    "code": data.code ? Basic.trimAndRemoveDoubleSpace(data.code) : null,
                    "abstract": data.abstract ? Basic.trimAndRemoveDoubleSpace(data.abstract) : null,
                    "promugateAgency": {
                        id: this.selectedPromugateAgency ? this.selectedPromugateAgency.id : null
                    },
                    "promugateDate": data.promugateDate,
                    "effectDate": data.effectDate,
                    "scope": {
                        code: this.selectedDocumentScope.data.code
                    },
                    "kindMission": {
                        code: (this.selectedAdmstrProcedSector && this.selectedDocumentScope.data.code == "MISSION") ? this.selectedAdmstrProcedSector.data.code : null
                    },
                    "admstrProcedSector": {
                        id: (this.selectedAdmstrProcedSector && this.selectedDocumentScope.data.code == "ADMSTRPROCED") ? this.selectedAdmstrProcedSector.id : null
                    },
                    "legalDocType": {
                        id: this.selectedLegalDocType ? this.selectedLegalDocType.id : null
                    },
                    "attachedFile": data.attachedFile ? Basic.trimAndRemoveDoubleSpace(data.attachedFile) : null,
                    "effect": form.effect == true ? '1' : '0',
                    "note": data.note ? Basic.trimAndRemoveDoubleSpace(data.note) : null,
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
            this.admstrProcedSectorSvc.getAdmstrProcedSector("name", "asc", "").subscribe(rs => {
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

    getDocumentScopeList() {
        try {
            this.service.objType_list_by_objClass("DocumentScope").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDocumentScope = result.data;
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

    getMissionList() {
        try {
            this.service.objType_list_by_objClass("KindMission").subscribe(rs => {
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

    onSelectType(event) {
        this.selectedLegalDocType = event
    }

    onSelectAdmstrProcedSector(event) {
        this.selectedAdmstrProcedSector = event
        console.log(event)
    }

    onSelectAgency(event) {
        this.selectedPromugateAgency = event
    }

    openUploadFileModal() {
        this.uploadFileModal.type = "application/pdf"
        this.uploadFileModal.open();
    }

    submitUploadFile($event) {
        if ($event) {
            this.actionFormGroupControl.attachedFile.setValue($event);
        }
        this.uploadFileModal.close();
    }

    downloadFile() {
        if (this.actionFormGroupControl.attachedFile.value == '' || this.actionFormGroupControl.attachedFile.value == null) {
            this.toast.error(this.translate.instant('file-download-invalid'));
        }
        else {
            window.open(this.actionFormGroupControl.attachedFile.value);
        }
    }

    viewFile() {
        if (this.actionFormGroupControl.attachedFile.value == '' || this.actionFormGroupControl.attachedFile.value == null) {
            this.toast.error(this.translate.instant('file-download-invalid'));
        }
        else {
            this.downloadFileURI = this.actionFormGroupControl.attachedFile.value
            this.viewFileModal.open(this._detail.code)
        }
    }

    onSelectDocumentScope(event) {
        this.selectedDocumentScope = event
        if (this.selectedDocumentScope.data.code == "ADMSTRPROCED") {
            this.getAdmstrProcedSectors()
        }
        else {
            this.listAdmstrProcedSectors = []
            this.getMissionList()
            // TO DO
        }
    }

    formatDate(date: string){
        const [day, month, year] = date.split('/');
        return `${year}-${month}-${day}`;
    }
}
