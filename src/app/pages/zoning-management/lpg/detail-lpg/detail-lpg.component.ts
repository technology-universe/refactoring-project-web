import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { LpgModel } from '../../shared/models/lpg.model';
import { LpgService } from '../../shared/services/lpg.service';
import { LpgCreateComponent } from '../lpg-create/lpg-create.component';
import { LpgDetailComponent } from '../lpg-detail/lpg-detail.component';

@Component({
    selector: 'detail-lpg',
    templateUrl: './detail-lpg.component.html',
    styleUrls: ['./detail-lpg.component.scss']
})
export class DetailLpgComponent implements OnInit {

    @Input() lpgId: string;
    @Output() onClose = new EventEmitter<object>();
    @ViewChild(LpgCreateComponent) _createLpg
    @ViewChild(ConfirmModalComponent) _deleteModal;
    @ViewChild(LpgDetailComponent) _lpgDetailComponent;
    @Output() choseLocationIndCltDet = new EventEmitter<object>();

    lpgDetail: LpgModel = this.service.sample
    isHidden: boolean = true;

    // delete modal
    title: string;
    subTitle: string;
    modalType: string;

    listCareer: string
    constructor(public service: LpgService, public toast: ToastrService,
        public activatedRoute: ActivatedRoute, public translate: TranslateService) {
    }
    ngOnInit(): void {
    }

    back() {
        this.close();
    }

    open() {
        this.isHidden = false;
        this.service.lpgId = this.lpgId
        this.getDetail();
    }

    close() {
        this.isHidden = true;
        this.onClose.emit();
    }

    getDetail() {
        try {
            this.service.getDetail(this.lpgId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.lpgDetail = result.data;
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

    edit() {
        this._createLpg.lpgId = this.lpgId
        this._createLpg.open();
    }

    closeCreateComponent() {
        this.getDetail()
    }


    delete() {
        this.title = "zoning-management-lpg-confirmdelete_title";
        this.subTitle = "zoning-management-lpg-confirmdelete_subtitle";
        this.modalType = "delete";
        this._deleteModal.open(this.lpgId);
    }

    submit() {
        this._deleteModal.close();
        try {
            this.service.delete(this.lpgDetail.id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('zoning-management-lpg-delete-success'));

                    this.back()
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

    downloadFile() {
        if (this.lpgDetail.attachedFile == '' || this.lpgDetail.attachedFile == null) {
            this.toast.error(this.translate.instant('file-download-invalid'))
        }
        else {
            window.open(this.lpgDetail.attachedFile)
        }
    }

    //#region industrial cluster detail
    openLpgDetail(type: string) {
        if (type == 'LPG_KHOMOI') {
            this._lpgDetailComponent.numOfLpgDetail = this.lpgDetail.whNumOfNew
        }
        else if (type == 'LPG_TRAMCHIETNAPMOI') {
            this._lpgDetailComponent.numOfLpgDetail = this.lpgDetail.fsNumOfNew
        }
        else if (type == 'LPG_KHOTHANHPHAMMOI') {
            this._lpgDetailComponent.numOfLpgDetail = this.lpgDetail.bfNumOfNew
        }
        else if (type == 'LPG_TRAMDUONGONGMOI') {
            this._lpgDetailComponent.numOfLpgDetail = this.lpgDetail.pfNumOfNew
        }
        else if (type == 'LPG_TRAMOTOMOI') {
            this._lpgDetailComponent.numOfLpgDetail = this.lpgDetail.fcNumOfNew
        }
        else if (type == 'LPG_CUAHANGMOI') {
            this._lpgDetailComponent.numOfLpgDetail = this.lpgDetail.gsNumOfNew
        }
        this._lpgDetailComponent.lpgCode = this.lpgDetail.code;
        this._lpgDetailComponent.typeLpg = type;
        this._lpgDetailComponent.open();
    }

    closeLpgDetail() {
        this.lpgId = this.service.lpgId;
        this.getDetail()
    }

    choseLocation() {
        this.choseLocationIndCltDet.emit();
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._lpgDetailComponent.unHide()
    }
}
