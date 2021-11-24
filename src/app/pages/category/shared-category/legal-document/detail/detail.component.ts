import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LegalDocModel } from '@app/pages/category/shared/models/legal-doc.model';
import { LegalDocService } from '@app/pages/category/shared/services/legal-doc.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ViewFileComponent } from '../view-file/view-file.component';

@Component({
    selector: 'app-detail',
    templateUrl: './detail.component.html',
    styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
    @ViewChild(ViewFileComponent) viewFileModal;

    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    legalDocId: string
    legalDocDetail: LegalDocModel
    downloadFileURI: string
    constructor(public authService: AuthService, public toast: ToastrService,
        private routerService: Router, public translate: TranslateService,
        private service: LegalDocService, private activatedRoute: ActivatedRoute) {
        this.activatedRoute.params.subscribe(params => {
            this.legalDocId = params.id;
        })
    }

    ngOnInit(): void {
        this.loadData();
    }

    loadData() {
        try {
            this.service.read(this.legalDocId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.legalDocDetail = result.data;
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

    edit() {
        this.routerService.navigate(['category/shared/16/update', this.legalDocDetail.id], { queryParams: {} });
    }

    delete() {
        this.title = "category-legal-document-confirmdelete_title";
        this.subTitle = "category-legal-document-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(this.legalDocId);
    }

    submit($event) {
        try {
            this.service.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("category-legal-document-delete-success"));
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
        this.deleteModal.close();
    }

    viewFile() {
        if (this.legalDocDetail.attachedFile) {
            this.downloadFileURI = this.legalDocDetail.attachedFile
            this.viewFileModal.open(this.legalDocDetail.code)
        }
    }
}
