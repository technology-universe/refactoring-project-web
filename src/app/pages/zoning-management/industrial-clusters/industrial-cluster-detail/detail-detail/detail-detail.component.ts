import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CareerModel } from '@app/pages/zoning-management/shared/models/career.model';
import { IndustrialClusterDetailModel } from '@app/pages/zoning-management/shared/models/industrial-clusters-detail.model';
import { IndustrialClustersModel } from '@app/pages/zoning-management/shared/models/industrial-clusters.model';
import { IndustrialClustersDetailService } from '@app/pages/zoning-management/shared/services/industrial-clusters-detail.service';
import { IndustrialClustersService } from '@app/pages/zoning-management/shared/services/industrial-clusters.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { IndustrialClustersCreateComponent } from '../../industrial-clusters-create/industrial-clusters-create.component';
import { IndustrialClusterDetailCreateComponent } from '../industrial-cluster-detail-create/industrial-cluster-detail-create.component';

@Component({
    selector: 'app-detail-ind-cluster-detail',
    templateUrl: './detail-detail.component.html',
    styleUrls: ['./detail-detail.component.scss']
})
export class DetailClusterDetailComponent implements OnInit {

    @Input() indCltDetailId: string;
    @Input() indCltCode: string;
    @Input() typeIndClt: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(IndustrialClusterDetailCreateComponent) _industrialClusterDetailCreateComponent;

    indClusterDetail: IndustrialClusterDetailModel = this.service.sample
    isHidden: boolean = true;

    // delete modal
    title: string;
    subTitle: string;
    modalType: string;

    listCareer: string
    constructor(public service: IndustrialClustersDetailService, public toast: ToastrService,
        public activatedRoute: ActivatedRoute, public translate: TranslateService) {
    }
    ngOnInit(): void {
    }

    back() {
        this.close();
    }

    open() {
        this.isHidden = false;
        this.getDetail(this.indCltDetailId);
    }

    close() {
        this.isHidden = true;
        this.onClose.emit();
    }

    getDetail(id) {
        try {
            this.service.getDetail(id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.indClusterDetail = result.data;

                    this.listCareer = ''
                    let careers: CareerModel[] = this.indClusterDetail['economicSectors']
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
                    this.typeIndClt = this.indClusterDetail.type.code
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
        this._industrialClusterDetailCreateComponent.industrialClusterCode = this.indClusterDetail.code;
        this._industrialClusterDetailCreateComponent.typeIndClt = this.indClusterDetail.type.code;
        this._industrialClusterDetailCreateComponent.indCltDetId = this.indClusterDetail.id;
        this._industrialClusterDetailCreateComponent.open();
    }

    closeIndustrialClusterDetailCreate() {
        this.getDetail(this._industrialClusterDetailCreateComponent.indCltDetId)
    }

    delete() {
        this.title = "zoning-management-ind-clt-det-confirmdelete_title";
        this.subTitle = "zoning-management-ind-clt-det-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open();
    }

    submit() {
        this.deleteModal.close();
        try {
            this.service.delete(this.indClusterDetail.id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('zoning-management-ind-cluster-delete-success'));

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
        this.choseLocationIndCltDetCre.emit();
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._industrialClusterDetailCreateComponent.indCltDetId = this.indClusterDetail.id
        this._industrialClusterDetailCreateComponent.unHide();
    }

}
