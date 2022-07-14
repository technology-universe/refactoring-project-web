import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { LegalDocModel } from '@app/pages/category/shared/models/legal-doc.model';
import { LegalDocService } from '@app/pages/category/shared/services/legal-doc.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjClassModel } from '@app/shared/models/user-permission.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ViewFileComponent } from '../view-file/view-file.component';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';

@Component({
    selector: 'app-detail',
    templateUrl: './detail.component.html',
    styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
    @ViewChild(ViewFileComponent) viewFileModal;
    @ViewChild('modal') _viewAttachFileModal: ViewAttachFileModalComponent;
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    legalDocId: string
    legalDocDetail: LegalDocModel
    downloadFileURI: string

    objClass: string = 'LegalDoc'
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;

    listAdmstrProceds: string
    listAdmstrProcedSector: string
    listKindMissions: string
    listReplacedDocs: string
    listJoin: string

    constructor(public authService: AuthService, public toast: ToastrService,
        private routerService: Router, public translate: TranslateService,
        private service: LegalDocService, private activatedRoute: ActivatedRoute, private userPermService: UserPermissionService) {
        this.activatedRoute.params.subscribe(params => {
            this.legalDocId = params.id;
        })
    }

    ngOnInit(): void {
        this.loadData();
    }

    checkPermission(objClass: ObjClassModel, type: PermissionType) {
        if (!objClass.id) return false;
        return this.userPermService.checkPermission(objClass, type)
    }

    getCurrentObjClass() {
        this.userPermService.getObjClassByCode(this.objClass, "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let data = result.data as ObjClassModel[];
                for (let oc of data) {
                    if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
                        this.currentObjClass = oc;
                        break;
                    }
                }
                if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    loadData() {
        this.service.read(this.legalDocId).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.legalDocDetail = result.data;

                this.listAdmstrProceds = this.flattenList(this.legalDocDetail.admstrProceds)
                this.listAdmstrProcedSector = this.flattenList(this.legalDocDetail.admstrProcedSectors)
                this.listKindMissions = this.flattenList(this.legalDocDetail.kindMissions)
                this.listJoin = this.listAdmstrProcedSector + this.listKindMissions

                this.listReplacedDocs = this.flattenList(this.legalDocDetail.replacedDocs, 'code')

            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    back() {
        this.routerService.navigate(['category/industry-and-trade/22/'], { queryParams: {} });
    }

    edit() {
        this.routerService.navigate(['category/industry-and-trade/22/update', this.legalDocDetail.id], { queryParams: {} });
    }

    delete() {
        this.title = "category-legal-document-confirmdelete_title";
        this.subTitle = "category-legal-document-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(this.legalDocId);
    }

    submit($event) {
        this.service.delete($event).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translate.instant("category-legal-document-delete-success"));
                this.back()
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
        this.deleteModal.close();
    }

    async viewFile() {
        if (this.legalDocDetail.attachedFile) {
            let value = this.legalDocDetail.attachedFile
            let extension = value.substr(value.lastIndexOf('.') + 1).toLowerCase()
            if (extension == 'rar' || extension == 'zip') {
                return this.toast.error(this.translate.instant('file-view-invalid'));
            }
            else {
                this.downloadFileURI = this.legalDocDetail.attachedFile;
                let extensionArr =  this.downloadFileURI.split(".");
                let extension = extensionArr[extensionArr.length - 1];
                let fileType = 'application/pdf';
                let blob = await fetch(this.downloadFileURI).then(r => r.blob());
                let url = '';
                if (extension.toLowerCase() === 'doc' || extension.toLocaleLowerCase() === 'docx') {
                    fileType = 'application/octet-stream';
                    url = 'https://docs.google.com/viewerng/viewer?url=' + this.downloadFileURI;
                } else {
                    fileType = 'application/pdf';
                    const file = new Blob([blob], { type: fileType });
                    url = URL.createObjectURL(file);
                }
                // this.viewFileModal.open(this.legalDocDetail.code);
                //this._viewAttachFileModal.open(this.downloadFileURI);
                
                window.open(url, '_blank');
            }
        }
    }

    flattenList(list: any, showingData?: string) {
        let result: string = ""
        list.forEach(data => {
            if (showingData == 'code') result += "- " + data.code + "\r\n"
            else result += "- " + data.name + "\r\n"
        })
        return result
    }
}
