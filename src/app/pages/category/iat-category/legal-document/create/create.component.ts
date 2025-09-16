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
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadService } from '@app/pages/zoning-management-ol/shared/services/file-upload.service';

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
    @ViewChild('replacedDoc') _selectboxReplacedDoc;

    _id: string;
    _detail: LegalDocModel;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;

    titleAdmstrProcedSector = 'category-legal-document-admstr-proced-sector-select'
    titleLegalDocType = 'category-legal-document-legal-doc-type-select'
    titleDocumentScope = 'category-legal-document-scope-select'

    //file
    file: FilesUploadModelV2;
    fileUrl: string = "";
    fileTemp: File;
    fileUploadName: string = "";  // name file chosed
    fileTypeCode: string = "LegalDoc";
    // selected option 
    listAdmstrProced: AdmstrProcedModel[] = []
    selectedAdmstrProced: AdmstrProcedModel[];
    selectedReplacedDoc: LegalDocModel[] = [];
    selectedLegalDocType: any = ""
    selectedPromulgateAgency: any = ""
    selectedAdmstrProcedSector: any
    selectedDocumentScope: any
    selectedDocFormType: any

    listLegalDocTypes: LegalDocumentTypeModel[] = []
    listAdmstrProcedSectors: AdmstrProcedSectorModel[] = []
    listPromugateAgencys: PromulgateAgencyModel[] = []
    listJoinAdmstrProcedSector: any
    listAdmstrProcedSector: any
    listMission: any
    listReplacedLegalDocsAdmstrProced: any
    listDocumentScope: ObjTypeModel[] = []
    listLegalDocEffect: ObjTypeModel[] = []
    listDocFormTypes: ObjTypeModel[] = []
    listReplacedLegalDocs: LegalDocModel[] = []

    DOC_FORM_TYPE = 'DocFormType'

    constructor(
        private fileUploadService: FileUploadService,
        public authService: AuthService, 
        public service: LegalDocService, 
        public toast: ToastrService, 
        private routerService: Router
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

    ngOnInit(): void {
        this.checkUrl();

        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            abstract: new FormControl('', [Validators.required]),
            legalDocType: new FormControl('', [Validators.required]),
            promulgateAgency: new FormControl('', [Validators.required]),
            promulgateDate: new FormControl('', [Validators.required]),
            effectDate: new FormControl(''),
            attachedFile: new FormControl(''),
            docFormType: new FormControl(undefined, [Validators.required]),
            effect: new FormControl(undefined, [Validators.required]),
            note: new FormControl(''),
        });
         // file
        this.fileTemp = null;
        this.fileUploadName = '';

        this.selectedAdmstrProced = [];
        this.selectedAdmstrProcedSector = []
        if (!this.isCreatePage && this._id) {
            this.loadData();
        }
        else {
            this.titleAdmstrProcedSector = 'category-legal-document-admstr-proced-sector-select'
            this.titleLegalDocType = 'category-legal-document-legal-doc-type-select'
            this.selectedDocFormType = undefined
            
            this.getAdmstrProcedSectors()
            this.getLegalDocTypes()
            this.getPromugateAgencys()
            this.getDocumentScopeList()
            this.getLegalDocEffectList()
            this.getDocumentFormTypeList()
            this.getReplacedLegalDocs('code', 'asc', '')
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

    get attachedFile() {
        return this.actionFormGroup.get('attachedFile');
    }

    get docFormType() {
        return this.actionFormGroup.get('docFormType');
    }

    get effect() {
        return this.actionFormGroup.get('effect');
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
        this.service.read(this._id).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this._detail = result.data;
                let admstrProcedSectors = this._detail.admstrProcedSectors.length > 0 ? this._detail.admstrProcedSectors : null
                let kindMissions = this._detail.kindMissions.length > 0 ? this._detail.kindMissions : null
                let listJoin;
                if (admstrProcedSectors != null && kindMissions != null) {
                    listJoin = [...admstrProcedSectors, ...kindMissions]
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
                    "promulgateDate": this._detail.promulgateDate,
                    "legalDocType": this._detail.legalDocType.code,
                    "effectDate": this._detail.effectDate ? this._detail.effectDate : null,
                    "effect": this._detail.effect,
                    "attachedFile": this._detail.attachedFile ? this._detail.attachedFile : "",
                    "note": this._detail.note ? this._detail.note : "",
                    "docFormType": this._detail.docFormType ?? null,
                });
                this.fileUrl = this._detail.attachedFile ? this._detail.attachedFile : "";
                this.fileUploadName = this.fileUrl;
                // TTHC
                let admstrProcedDetail = this._detail.admstrProceds
                this._selectboxAdmstrProced.currentValue = admstrProcedDetail.length > 0 ? admstrProcedDetail : null
                // Phạm vi
                this.selectedDocumentScope = {
                    id: this._detail.scope.id,
                    data: this._detail.scope
                }
                this.titleDocumentScope = this._detail.scope.name

                let replacedDocsDetail = this._detail.replacedDocs
                this._selectboxReplacedDoc.currentValue = replacedDocsDetail.length > 0 ? replacedDocsDetail : null
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        }, () => {
            this.getAdmstrProcedSectors()
            this.getLegalDocTypes()
            this.getPromugateAgencys()
            this.getDocumentScopeList()
            this.getLegalDocEffectList()
            this.getDocumentFormTypeList()
            this.getReplacedLegalDocs('code', 'asc', '')
        })
    }

    back() {
        this.basicService.backToPreviousPage('category/industry-and-trade/22');
    }

    submit() {
        this.handleSubmit();
    }

    handleSubmit(){
        if(this.fileTemp){
            this.fileUploadService.uploadFile(this.fileTemp, this.fileTypeCode).subscribe(rs => {
              let result = rs as ApiReturnModel;
              if (result.code == 0) {
                this.file = result.data[0];
                this.fileUrl = this.file.downloadFileURI;
                this.actionFormGroupControl.attachedFile.setValue(this.fileUrl);
                this.action();
              } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
              }
            }, error => {
              this.toast.error(error.message);
            })
          }else{
            this.action();
          }
    }

    action(){
        const form = this.actionFormGroup.value;
        let data = form as LegalDocModel;
        let agency = this.listPromugateAgencys.find(s => s.code == this.selectedPromulgateAgency)
        let legalDocType = this.listLegalDocTypes.find(s => s.code == this.selectedLegalDocType)

        let admstrProcedSectorsValue = [];
        let kindMissionValue = [];
        let sele = this.selectedAdmstrProcedSector
        for (let i = 0; i < sele.length; i++) {
            let checkAdmstrProcedSector = this.listAdmstrProcedSector.some(function (el) {
                return el.code == sele[i].code;
            });
            if (checkAdmstrProcedSector) {
                admstrProcedSectorsValue.push(sele[i])
            }
            else {
                kindMissionValue.push(sele[i])
            }
        }
        if (data.id.toString() === '') {
            // Tạo mới
            let reqObjectData = {
                "code": Basic.trimAndRemoveDoubleSpace(data.code),
                "abstract": Basic.trimAndRemoveDoubleSpace(data.abstract),
                "promulgateAgency": {
                    id: agency.id,
                },
                "promulgateDate": data.promulgateDate,
                "effectDate": data.effectDate ? data.effectDate : null,
                "scope": this.selectedDocumentScope.data,
                "legalDocType": {
                    id: legalDocType.id
                },
                "docFormType": this.selectedDocFormType,
                "attachedFile": data.attachedFile ? Basic.trimAndRemoveDoubleSpace(data.attachedFile) : null,
                "effect": form.effect,
                "note": data.note ? Basic.trimAndRemoveDoubleSpace(data.note) : null,
                'admstrProceds': this.selectedAdmstrProced ? this.selectedAdmstrProced.map(item => ({id: item.id, code: item.code})) : null,
                'admstrProcedSectors': admstrProcedSectorsValue ? admstrProcedSectorsValue.map(item => ({id: item.id, code: item.code})) : null,
                'kindMissions': kindMissionValue ? kindMissionValue : null,
                "replacedDocs": this.selectedReplacedDoc ? this.selectedReplacedDoc.map(item => ({id: item.id, code: item.code})) : null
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
                this.toast.error(error.message);
            })
        } else {
            // Cập nhật
            let reqObjectData = {
                "id": data.id,
                "code": data.code ? Basic.trimAndRemoveDoubleSpace(data.code) : null,
                "abstract": data.abstract ? Basic.trimAndRemoveDoubleSpace(data.abstract) : null,
                "promulgateAgency": {
                    id: agency.id ? agency.id : null
                },
                "promulgateDate": data.promulgateDate ? data.promulgateDate : null,
                "effectDate": data.effectDate ? data.effectDate : null,
                "scope": this.selectedDocumentScope.data,
                "legalDocType": {
                    id: legalDocType ? legalDocType.id : null
                },
                "docFormType": this.selectedDocFormType,
                "attachedFile": data.attachedFile ? Basic.trimAndRemoveDoubleSpace(data.attachedFile) : null,
                "effect": form.effect,
                "note": data.note ? Basic.trimAndRemoveDoubleSpace(data.note) : null,
                'admstrProceds': this.selectedAdmstrProced ? this.selectedAdmstrProced.map(item => ({id: item.id, code: item.code})) : null,
                'admstrProcedSectors': admstrProcedSectorsValue ? admstrProcedSectorsValue.map(item => ({id: item.id, code: item.code})) : null,
                'kindMissions': kindMissionValue ? kindMissionValue : null,
                "replacedDocs": this.selectedReplacedDoc ? this.selectedReplacedDoc.map(item => ({id: item.id, code: item.code})) : null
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
    getLegalDocTypes() {
        this.legalDocTypeSvc.getAllLegalDocumentTypes("name", "asc", "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listLegalDocTypes = result.data;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    getAdmstrProcedSectors() {
        this.admstrProcedSectorSvc.getAdmstrProcedSector("name", "asc", "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listAdmstrProcedSector = result.data;
                this.getMissionList()
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    getMissionList() {
        this.service.objType_list_by_objClass("KindMission").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listMission = result.data;
                this.listJoinAdmstrProcedSector = [...this.listAdmstrProcedSector, ...this.listMission];
                // selectbox admstrProcedSector
                this._selectboxAdmstrProcedSector.dropdownData = this.listJoinAdmstrProcedSector
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    getPromugateAgencys() {
        this.promulgateAgencySvc.listPromulgateAgencys("name", "asc", "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listPromugateAgencys = result.data;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    getDocumentScopeList() {
        this.service.objType_list_by_objClass("DocumentScope").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listDocumentScope = result.data;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    getLegalDocEffectList() {
        this.service.objType_list_by_objClass('LegalDocEffect').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listLegalDocEffect = result.data;
                this.effect.patchValue(this.listLegalDocEffect?.find(item => this.effect.value.id === item.id));
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    getDocumentFormTypeList() {
        this.service.objType_list_by_objClass(this.DOC_FORM_TYPE).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listDocFormTypes = result.data;
                this.docFormType.patchValue(this.listDocFormTypes?.find(item => item.id === this.docFormType.value?.id));
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    loadAdmstrProced(admstrProcedSector: string) {
        this.admstrProcedSvc.getAdmstrProcedByAdmstrProcedSector(admstrProcedSector, 'name', 'asc', '').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listAdmstrProced = [...this.listAdmstrProced, ...result.data];
                this._selectboxAdmstrProced.dropdownData = this.listAdmstrProced
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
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

    getReplacedLegalDocs(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.listLegalDocs(sortBy, sortOrder, searchKey, '').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listReplacedLegalDocs = result.data
                this._selectboxReplacedDoc.dropdownData = this.listReplacedLegalDocs
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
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
        const file = $event;
        if (!file) return;
        this.fileTemp = file;
        this.fileUploadName = this.fileTemp.name;
        this.actionFormGroupControl.attachedFile.setValue(this.fileUploadName);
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

    async viewFile() {
        let value = this.actionFormGroupControl.attachedFile.value
        let extension = value.substr(value.lastIndexOf('.') + 1).toLowerCase()
        if (value == '' || value == null) {
            return this.toast.error(this.translate.instant('file-download-invalid'));
        }
        else if (extension == 'rar' || extension == 'zip') {
            return this.toast.error(this.translate.instant('file-view-invalid'));
        }
        else {
            this.fileUrl = value
            // this.viewFileModal.open(this._detail.code)
            let extensionArr = this.fileUrl.split(".");
            let extension = extensionArr[extensionArr.length - 1];
            let blob = await fetch(this.fileUrl).then(r => r.blob());
            let url = '';
            if (extension.toLowerCase() === 'doc' || extension.toLocaleLowerCase() === 'docx') {
                url = 'https://docs.google.com/viewerng/viewer?url=' + this.fileUrl;
            } else {
                const fileType = 'application/pdf';
                const file = new Blob([blob], { type: fileType });
                url = URL.createObjectURL(file);
            }
            // this.viewFileModal.open(this.legalDocDetail.code);
            //this._viewAttachFileModal.open(this.downloadFileURI);

            window.open(url, '_blank');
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
        if (stringAfterDash != '') {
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
            if (!this.selectedDocumentScope) return true;
            if (!this.selectedAdmstrProcedSector) return true;
        }
    }

    removeDuplicated(arr) {
        let ids = arr.map(o => o.id)
        arr = arr.filter(({ id }, index) => !ids.includes(id, index + 1))
        return arr
    }
}
