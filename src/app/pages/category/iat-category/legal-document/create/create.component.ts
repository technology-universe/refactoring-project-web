import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { AdmstrProcedSectorModel } from '@app/pages/category/shared/models/admstr-proced-sector.model';
import { AdmstrProcedModel } from '@app/pages/category/shared/models/admstr-proced.model';
import { LegalDocModel, PromulgateAgencyModel } from '@app/pages/category/shared/models/legal-doc.model';
import { LegalDocumentTypeModel } from '@app/pages/category/shared/models/legal-document-type';
import { AdmstrProcedSectorService } from '@app/pages/category/shared/services/admstr-proced-sector.service';
import { AdmstrProcedService } from '@app/pages/category/shared/services/admstr-proced.service';
import { LegalDocService } from '@app/pages/category/shared/services/legal-doc.service';
import { LegalDocumentTypeService } from '@app/pages/category/shared/services/legal-document-type-category.service';
import { PromulgateAgencyService } from '@app/pages/category/shared/services/promulgate-agency.service';
import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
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
    @ViewChild('admstrProced') _selectboxAdmstrProced;
    @ViewChild('admstrProcedSector') _selectboxAdmstrProcedSector;
    _id: string;
    _detail: LegalDocModel;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;

    listLegalDocTypes: LegalDocumentTypeModel[] = []
    listAdmstrProcedSectors: AdmstrProcedSectorModel[] = []
    listPromugateAgencys: PromulgateAgencyModel[] = []

    titleAdmstrProcedSector = 'category-legal-document-admstr-proced-sector-select'
    titleLegalDocType = 'category-legal-document-legal-doc-type-select'
    titleDocumentScope = 'category-legal-document-scope-select'
    selectedLegalDocType: any = ""
    selectedPromulgateAgency: any = ""
    selectedAdmstrProcedSector: any
    selectedDocumentScope: any
    selectedDocFormType: any
    fileUpload: any;
    downloadFileURI: string
    listDocumentScope: ObjTypeModel[] = []
    listDocFormTypes: ObjTypeModel[] = []
    // 
    listAdmstrProced: AdmstrProcedModel[] = []
    selectedAdmstrProced: AdmstrProcedModel[];

    listJoinAdmstrProcedSector: any
    listAdmstrProcedSector: any
    listMission: any
    listLegalDocAdmstrProced: any
    DOC_FORM_TYPE = 'DocFormType'

    constructor(public authService: AuthService, public service: LegalDocService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService
        , private legalDocTypeSvc: LegalDocumentTypeService
        , private admstrProcedSectorSvc: AdmstrProcedSectorService
        , private promulgateAgencySvc: PromulgateAgencyService
        , private admstrProcedSvc: AdmstrProcedService
        , public basicService: BasicService) {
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

    ngOnInit():void {
        this.getAdmstrProcedSectors()
        this.getLegalDocTypes()
        this.getPromugateAgencys()
        this.getDocumentScopeList()
        this.getDocumentFormTypeList()
        this.checkUrl();

        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            abstract: new FormControl('', [Validators.required]),
            legalDocType: new FormControl('', [Validators.required]),
            promulgateAgency: new FormControl('', [Validators.required]),
            promulgateDate: new FormControl('', [Validators.required]),
            effectDate: new FormControl(''),
            effect: new FormControl('1', [Validators.required]),
            attachedFile: new FormControl(''),
            note: new FormControl(''),
            docFormType: new FormControl(''),
            replaceDoc: new FormControl(''),
        });
        this.selectedAdmstrProced = [];
        this.selectedAdmstrProcedSector = []
        if (!this.isCreatePage && this._id) {
            this.loadData();
        }
        else {
            this.titleAdmstrProcedSector = 'category-legal-document-admstr-proced-sector-select'
            this.titleLegalDocType = 'category-legal-document-legal-doc-type-select'
            this.selectedDocFormType = ''
        }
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

    get legalDocType() {
        return this.actionFormGroup.get('legalDocType');
    }

    get promulgateAgency() {
        return this.actionFormGroup.get('promulgateAgency');
    }

    get promulgateDate() {
        return this.actionFormGroup.get('promulgateDate');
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

    get docFormType() {
        return this.actionFormGroup.get('docFormType');
    }

    get replaceDoc() {
        return this.actionFormGroup.get('replaceDoc');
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
                    let admstrProcedSectors = this._detail.admstrProcedSectors.length > 0 ? this._detail.admstrProcedSectors : null
                    if (admstrProcedSectors != null) {
                        admstrProcedSectors = this.removeDuplicated(admstrProcedSectors)
                    }
                    let kindMissions = this._detail.kindMissions.length > 0 ? this._detail.kindMissions : null
                    if (kindMissions != null) {
                        kindMissions = this.removeDuplicated(kindMissions)
                    }
                    let listJoin;
                    if (admstrProcedSectors != null && kindMissions != null) {
                        listJoin = [ ...admstrProcedSectors, ...kindMissions]
                    }
                    else if (admstrProcedSectors != null) {
                        listJoin = admstrProcedSectors
                    }
                    else {
                        listJoin = kindMissions
                    }
                    this._selectboxAdmstrProcedSector.currentValue = listJoin
                    if (admstrProcedSectors) {
                        for (let i = 0; i < admstrProcedSectors.length; i++) {
                            this.loadAdmstrProced(admstrProcedSectors[i].id)
                        }
                    }
                    this.actionFormGroup.setValue({
                        "id": this._detail.id,
                        "code": this._detail.code,
                        "abstract": this._detail.abstract,
                        "promulgateAgency": this._detail.promulgateAgency.code,
                        "promulgateDate": this.formatDate(this._detail.promulgateDate),
                        "legalDocType": this._detail.legalDocType.code,
                        "effectDate": this._detail.effectDate ? this.formatDate(this._detail.effectDate) : null,
                        "effect": this._detail.effect,
                        "attachedFile": this._detail.attachedFile ? this._detail.attachedFile : "",
                        "note": this._detail.note ? this._detail.note : "",
                        "docFormType": this._detail.docFormType ? this._detail.docFormType.code : '',
                        "replaceDoc": this._detail.replaceDoc ? this._detail.replaceDoc : null
                    });
                    // TTHC
                    let admstrProcedDetail = this._detail.admstrProceds
                    admstrProcedDetail = this.removeDuplicated(admstrProcedDetail)
                    this._selectboxAdmstrProced.currentValue = admstrProcedDetail.length > 0 ? admstrProcedDetail : null
                    // Phạm vi
                    this.selectedDocumentScope = {
                        id: this._detail.scope.id,
                        data: this._detail.scope
                    }
                    this.titleDocumentScope = this._detail.scope.name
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
        this.basicService.backToPreviousPage('category/industry-and-trade/22');
        //this.routerService.navigate(['category/industry-and-trade/22/'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as LegalDocModel;
        let agency = this.listPromugateAgencys.find(s => s.code == this.selectedPromulgateAgency)
        let legalDocType = this.listLegalDocTypes.find(s => s.code == this.selectedLegalDocType)


        let admstrProcedSectorsValue = [];
        let kindMissionValue = [];
        let sele = this.selectedAdmstrProcedSector
        for (let i = 0; i < sele.length; i++) {
            let checkAdmstrProcedSector = this.listAdmstrProcedSector.some(function(el) {
                return el.code == sele[i].code;
            });
            if (checkAdmstrProcedSector == true) {
                admstrProcedSectorsValue.push(sele[i])
            }
            else {
                kindMissionValue.push(sele[i])
            }
        }
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                let reqObjectData = {
                    "code": Basic.trimAndRemoveDoubleSpace(data.code),
                    "abstract": Basic.trimAndRemoveDoubleSpace(data.abstract),
                    "promulgateAgency": {
                        id: agency.id,
                    },
                    "promulgateDate": data.promulgateDate,
                    "effectDate": data.effectDate ? data.effectDate : null,
                    "scope": {
                        code: this.selectedDocumentScope.data.code
                    },
                    "legalDocType": {
                        id: legalDocType.id
                    },
                    "docFormType": {
                        code: this.selectedDocFormType ? this.selectedDocFormType : null
                    },
                    "attachedFile": data.attachedFile ? Basic.trimAndRemoveDoubleSpace(data.attachedFile) : null,
                    "effect": form.effect ? form.effect : null,
                    "note": data.note ? Basic.trimAndRemoveDoubleSpace(data.note) : null,
                    'admstrProceds': this.selectedAdmstrProced != [] ? this.selectedAdmstrProced : null,
                    'admstrProcedSectors': admstrProcedSectorsValue != [] ? admstrProcedSectorsValue : null,
                    'kindMissions': kindMissionValue != [] ? kindMissionValue : null,
                    "replaceDoc": data.replaceDoc ? Basic.trimAndRemoveDoubleSpace(data.replaceDoc) : null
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
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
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
                    "promulgateAgency": {
                        id: agency.id ? agency.id : null
                    },
                    "promulgateDate": data.promulgateDate ? data.promulgateDate : null,
                    "effectDate": data.effectDate ? data.effectDate : null,
                    "scope": {
                        code: this.selectedDocumentScope ? this.selectedDocumentScope.data.code : null
                    },
                    "legalDocType": {
                        id: legalDocType ? legalDocType.id : null
                    },
                    "docFormType": {
                        code: this.selectedDocFormType ? this.selectedDocFormType : null
                    },
                    "attachedFile": data.attachedFile ? Basic.trimAndRemoveDoubleSpace(data.attachedFile) : null,
                    "effect": form.effect ? form.effect : null,
                    "note": data.note ? Basic.trimAndRemoveDoubleSpace(data.note) : null,
                    'admstrProceds': this.selectedAdmstrProced != [] ? this.selectedAdmstrProced : null,
                    'admstrProcedSectors': admstrProcedSectorsValue != [] ? admstrProcedSectorsValue : null,
                    'kindMissions': kindMissionValue != [] ? kindMissionValue : null,
                    "replaceDoc": data.replaceDoc ? Basic.trimAndRemoveDoubleSpace(data.replaceDoc) : null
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
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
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
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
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
                    this.listAdmstrProcedSector = result.data;
                    this.getMissionList()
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
    
    getMissionList() {
        try {
            this.service.objType_list_by_objClass("KindMission").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listMission = result.data;
                    this.listJoinAdmstrProcedSector = [ ...this.listAdmstrProcedSector, ...this.listMission];
                    // selectbox admstrProcedSector
                    this._selectboxAdmstrProcedSector.dropdownData = this.listJoinAdmstrProcedSector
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
                    this.listPromugateAgencys = result.data;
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
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    getDocumentFormTypeList() {
        try {
            this.service.objType_list_by_objClass(this.DOC_FORM_TYPE).subscribe(rs => {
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

    loadAdmstrProced(admstrProcedSector: string) {
        try {
            this.admstrProcedSvc.getAdmstrProcedByAdmstrProcedSector(admstrProcedSector, 'name', 'asc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listAdmstrProced = [ ...this.listAdmstrProced, ...result.data];
                    this._selectboxAdmstrProced.dropdownData = this.listAdmstrProced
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

    onSelectType(event) {
        this.selectedLegalDocType = event
    }

    onSelectAdmstrProcedSector(event) {
        this.selectedAdmstrProcedSector = event
        let admstrProcedSectors = event
        this._selectboxAdmstrProced.dropdownData = []
        this.listAdmstrProced = []
        for (let i = 0; i < admstrProcedSectors.length; i++) {
            this.loadAdmstrProced(admstrProcedSectors[i].id)
        }
    }

    onSelectAgency(event) {
        this.selectedPromulgateAgency = event
    }

    openUploadFileModal() {
        let pdf = 'application/pdf, '
        let doc = 'application/msword, '
        let docx = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document, '
        let zip = 'application/zip, '
        let rar = '.rar'
        this.uploadFileModal.type = pdf + doc + docx + zip + rar
        this.uploadFileModal.open();
    }

    submitUploadFile($event) {
        if ($event) {
            this.actionFormGroupControl.attachedFile.setValue($event);
        }
        this.uploadFileModal.close();
    }

    downloadFile() {
        let value = this.actionFormGroupControl.attachedFile.value
        if (value == '' || value == null) {
            this.toast.error(this.translate.instant('file-download-invalid'));
        }
        else {
            window.open(this.actionFormGroupControl.attachedFile.value);
        }
    }

    viewFile() {
        let value = this.actionFormGroupControl.attachedFile.value
        let extension = value.substr(value.lastIndexOf('.') + 1).toLowerCase()
        if (value == '' || value == null) {
            return this.toast.error(this.translate.instant('file-download-invalid'));
        }
        else if (extension == 'rar' || extension == 'zip') {
            return this.toast.error(this.translate.instant('file-view-invalid'));
        }
        else {
            this.downloadFileURI = value
            this.viewFileModal.open(this._detail.code)
        }
    }

    onSelectDocumentScope(event) {
        this.selectedDocumentScope = event
    }

    autofill() {
        let codeValue = this.actionFormGroupControl.code.value
        let stringAfterBackslash = codeValue.substr(codeValue.lastIndexOf('/') + 1);
        let stringBeforeDash = stringAfterBackslash.substr(0, stringAfterBackslash.indexOf('-'))
        let stringAfterDash = stringAfterBackslash.substr(stringAfterBackslash.indexOf('-') + 1);

        // Quốc hội
        if (stringAfterBackslash.substr(0, 2) == "QH") {
            this.selectedPromulgateAgency = "QH"
            this.selectedLegalDocType = "2"
        }
        // Loại văn bản
        if (stringBeforeDash != '') {
            this.listLegalDocTypes.forEach(item => {
                if (item.abbreviation == stringBeforeDash.toUpperCase()) {
                    this.selectedLegalDocType = item.code
                }
            })
        }
        // Cơ quan ban hành
        if(stringAfterDash != '') {
            this.listPromugateAgencys.forEach(item => {
                if (item.code == stringAfterDash.toUpperCase()) {
                    this.selectedPromulgateAgency = item.code
                }
            })
        }
    }

    disabledButton() {
        if (this.actionFormGroup.invalid) {
            return true;
        }
        if (this.isCreatePage) {
            //if (!this.selectedDocFormType) return true;
            if (!this.selectedDocumentScope) return true;
            if (!this.selectedAdmstrProcedSector) return true;
        }
    }

    formatDate(date: string){
        const [day, month, year] = date.split('/');
        return `${year}-${month}-${day}`;
    }

    removeDuplicated(arr) {
        let ids = arr.map(o => o.id)
        arr = arr.filter(({id}, index) => !ids.includes(id, index + 1))
        return arr
    }

    disableAdmstrProced() {
        if (this.isCreatePage) {
            
        }
    }
}
