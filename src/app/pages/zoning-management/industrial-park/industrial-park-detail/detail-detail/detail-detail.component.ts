import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CareerModel } from '@app/pages/zoning-management/shared/models/career.model';
import { IndustrialParkDetailModel } from '@app/pages/zoning-management/shared/models/industrial-park-detail.model';
import { IndustrialParkDetailService } from '@app/pages/zoning-management/shared/services/industrial-park-detail.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { IndustrialParkDetailCreateComponent } from '../industrial-park-detail-create/industrial-park-detail-create.component';

@Component({
    selector: 'app-detail-ind-park-detail',
    templateUrl: './detail-detail.component.html',
    styleUrls: ['./detail-detail.component.scss']
})
export class DetailParkDetailComponent implements OnInit {

    @Input() indParkDetailId: string;
    @Input() indParkCode: string;
    @Input() typeIndPark: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndParkDetCre = new EventEmitter<object>();

    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(IndustrialParkDetailCreateComponent) _industrialParkDetailCreateComponent;

    indParkDetail: IndustrialParkDetailModel = this.service.sample
    isHidden: boolean = true;

    // delete modal
    title: string;
    subTitle: string;
    modalType: string;

    listCareer: string
    constructor(public service: IndustrialParkDetailService, public toast: ToastrService,
        public activatedRoute: ActivatedRoute, public translate: TranslateService) {
    }
    ngOnInit(): void {
    }

    back() {
        this.close();
    }

    open() {
        this.isHidden = false;
        this.getDetail();
    }

    close() {
        this.isHidden = true;
        this.onClose.emit();
    }

    getDetail() {
        try {
            this.service.getDetail(this.indParkDetailId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.indParkDetail = result.data;

                    this.listCareer = ''
                    let careers: CareerModel[] = this.indParkDetail['economicSectors']
                    if (careers.length > 0) {
                        for (let i = 0; i < careers.length; i++) {
                            if (i == careers.length - 1) {
                                this.listCareer = this.listCareer + careers[i]['name']
                            }
                            else {
                                this.listCareer = this.listCareer + careers[i]['name'] + ', '
                            }
                        }
                    }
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
        this._industrialParkDetailCreateComponent.industrialParkCode = this.indParkDetail.code;
        this._industrialParkDetailCreateComponent.typeIndPark = this.indParkDetail.type.code;
        this._industrialParkDetailCreateComponent.indParkDetId = this.indParkDetail.id;
        this._industrialParkDetailCreateComponent.open();
    }

    closeIndustrialParkDetailCreate() {
        this.getDetail()
    }

    delete() {
        this.title = "zoning-management-ind-park-det-confirmdelete_title";
        this.subTitle = "zoning-management-ind-park-det-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open();
    }

    submit() {
        this.deleteModal.close();
        try {
            this.service.delete(this.indParkDetail.id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('zoning-management-ind-park-delete-success'));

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

    choseLocation() {
        this.choseLocationIndParkDetCre.emit();
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._industrialParkDetailCreateComponent.indParkDetId = this.indParkDetail.id
        this._industrialParkDetailCreateComponent.unHide();
    }

}
