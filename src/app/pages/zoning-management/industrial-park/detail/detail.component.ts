import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CareerModel } from '../../shared/models/career.model';
import { IndustrialParkModel } from '../../shared/models/industrial-park.model';
import { IndustrialParkService } from '../../shared/services/industrial-park.service';
import { IndustrialParkCreateComponent } from '../industrial-park-create/industrial-park-create.component';
import { IndustrialParkDetailComponent } from '../industrial-park-detail/industrial-park-detail.component';

@Component({
    selector: 'app-detail-ind-park',
    templateUrl: './detail.component.html',
    styleUrls: ['./detail.component.scss']
})
export class DetailParkComponent implements OnInit {
    @Input() indParkId: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndParkDet = new EventEmitter<object>();

    @ViewChild(IndustrialParkCreateComponent) _createParks
    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(IndustrialParkDetailComponent) _industrialParkDetailComponent;

    indParkDetail: IndustrialParkModel = this.service.sample
    isHidden: boolean = true;

    // delete modal
    title: string;
    subTitle: string;
    modalType: string;

    listCareer: string
    constructor(public service: IndustrialParkService, public toast: ToastrService,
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
            this.service.getDetail(this.indParkId).subscribe(rs => {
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
        this._createParks.indParkId = this.indParkId
        this._createParks.open();
    }

    closeCreateComponent() {
        this.getDetail()
    }


    delete() {
        this.title = "zoning-management-ind-park-confirmdelete_title";
        this.subTitle = "zoning-management-ind-park-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(this.indParkId);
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

    downloadFile() {
        if (this.indParkDetail.attachedFile == '' || this.indParkDetail.attachedFile == null){
            this.toast.error(this.translate.instant('file-download-invalid'))
        }
        else {
            window.open(this.indParkDetail.attachedFile)
        }
    }

    //#region industrial cluster detail
    openIndustrialParkDetail(type: string) {
            if (type == 'KCN_MOI'){
                this._industrialParkDetailComponent.numOfIndParkDetail = this.indParkDetail.numOfNewIndPark
            }
            else if (type == 'KCN_CHINHTRANG') {
                this._industrialParkDetailComponent.numOfIndParkDetail = this.indParkDetail.numOfUpgIndPark
            }
            else if (type == 'KCN_MORONG') {
                this._industrialParkDetailComponent.numOfIndParkDetail = this.indParkDetail.numOfNewIndParkExp
            }
            else {}
            this._industrialParkDetailComponent.industrialParkCode = this.indParkDetail.code;
            this._industrialParkDetailComponent.typeIndPark = type;
            this._industrialParkDetailComponent.open();
    }

    closeIndustrialParkDetail() {
        this.indParkId = this.service.indParkId
        this.getDetail()
    }

    choseLocation() {
        this.choseLocationIndParkDet.emit();
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._industrialParkDetailComponent.unHide()
    }
}
