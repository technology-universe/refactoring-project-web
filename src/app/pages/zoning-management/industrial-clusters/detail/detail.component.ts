import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CareerModel } from '../../shared/models/career.model';
import { IndustrialClustersModel } from '../../shared/models/industrial-clusters.model';
import { IndustrialClustersService } from '../../shared/services/industrial-clusters.service';
import { IndustrialClusterDetailComponent } from '../industrial-cluster-detail/industrial-cluster-detail.component';
import { IndustrialClustersCreateComponent } from '../industrial-clusters-create/industrial-clusters-create.component';

@Component({
    selector: 'app-detail-ind-cluster',
    templateUrl: './detail.component.html',
    styleUrls: ['./detail.component.scss']
})
export class DetailClusterComponent implements OnInit {
    @Input() indCltId: string;
    @Output() onClose = new EventEmitter<object>();
    @ViewChild(IndustrialClustersCreateComponent) _createClusters
    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(IndustrialClusterDetailComponent) _industrialClusterDetailComponent;
    @Output() choseLocationIndCltDet = new EventEmitter<object>();

    indClusterDetail: IndustrialClustersModel = this.service.sample
    isHidden: boolean = true;

    // delete modal
    title: string;
    subTitle: string;
    modalType: string;

    listCareer: string
    constructor(public service: IndustrialClustersService, public toast: ToastrService,
        public activatedRoute: ActivatedRoute, public translate: TranslateService) {
    }
    ngOnInit(): void {
    }

    back() {
        this.close();
    }

    open() {
        this.isHidden = false;
        this.service.indCltId = this.indCltId
        this.getDetail();
    }

    close() {
        this.isHidden = true;
        this.onClose.emit();
    }

    getDetail() {
        try {
            this.service.getDetail(this.indCltId).subscribe(rs => {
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
        this._createClusters.indCltId = this.indCltId
        this._createClusters.open();
    }

    closeCreateComponent() {
        this.indCltId = this.service.indCltId
        this.getDetail()
    }


    delete() {
        this.title = "zoning-management-ind-cluster-confirmdelete_title";
        this.subTitle = "zoning-management-ind-cluster-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(this.indCltId);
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

    downloadFile() {
        if (this.indClusterDetail.attachedFile == '' || this.indClusterDetail.attachedFile == null){
            this.toast.error(this.translate.instant('file-download-invalid'))
        }
        else {
            window.open(this.indClusterDetail.attachedFile)
        }
    }

    //#region industrial cluster detail
    openIndustrialClusterDetail(type: string) {
            if (type == 'CCN_MOI'){
                this._industrialClusterDetailComponent.numOfIndClusterDetail = this.indClusterDetail.numOfNewIndClt
            }
            else if (type == 'CCN_CHINHTRANG') {
                this._industrialClusterDetailComponent.numOfIndClusterDetail = this.indClusterDetail.numOfUpgIndClt
            }
            else if (type == 'CCN_MORONG') {
                this._industrialClusterDetailComponent.numOfIndClusterDetail = this.indClusterDetail.numOfNewIndCltExp
            }
            else {}
            this._industrialClusterDetailComponent.industrialClusterCode = this.indClusterDetail.code;
            this._industrialClusterDetailComponent.typeIndClt = type;
            this._industrialClusterDetailComponent.open();
    }

    closeIndustrialClusterDetail() {
        this.indCltId = this.service.indCltId
        this.getDetail()
    }

    choseLocation() {
        this.choseLocationIndCltDet.emit();
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._industrialClusterDetailComponent.unHide()
    }

}
