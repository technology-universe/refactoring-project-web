import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { formatDate } from '@angular/common';
import { SyncTaskModel } from '@app/pages/system-management/shared/models/sync-task.model';
import { SyncTaskService } from '@app/pages/system-management/shared/services/sync-task.service';
import { BooleanLiteral } from 'typescript';
import { IndustrialClustersService } from '../../shared/services/industrial-clusters.service';
import { IndustrialClustersModel } from '../../shared/models/industrial-clusters.model';
import { IndustrialClustersCreateComponent } from '../industrial-clusters-create/industrial-clusters-create.component';

@Component({
    selector: 'app-industrial-clusters-detail',
    templateUrl: './industrial-cluster-detail.component.html',
    styleUrls: ['./industrial-cluster-detail.component.scss']
})
export class IndustrialClusterDetailComponent implements OnInit {

    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    isHidden: boolean = true;
    listDetail: IndustrialClustersModel

    @ViewChild(IndustrialClustersCreateComponent) _industrialClusterCreate;
    @Input() checkLoad: BooleanLiteral;
    @Output() onClose = new EventEmitter<object>();

    indCluster: string = ""
    isShowCreate: boolean = false;
    checkLoadIndustrialClusterCreate: boolean = false

    changeCluster: boolean = false;

    constructor(private routerService: Router, public toast: ToastrService,
        public translate: TranslateService,
        public service: IndustrialClustersService) {
    }

    ngOnInit(): void {
        //this.loadData(this.indCluster)
    }

    loadData(id) {
        try {
            this.service.getDetail(id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0){
                    this.listDetail = result.data
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    delete() {
        this.title = "zoning-management-ind-cluster-confirmdelete_title";
        this.subTitle = "zoning-management-ind-cluster-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(this.indCluster);
    }

    submit($event) {
        this.deleteModal.close();
        try {
            this.service.delete($event).subscribe(rs => {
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

    back() {
        this.close()
    }

    edit(){
        this.service.planningId = this.indCluster
        this.openCreateComponent()
    }

    // open createComponent
    openCreateComponent() {
        if (!this.isShowCreate) {
            this._industrialClusterCreate.open()
            this.isShowCreate = !this.isShowCreate;
        }
        else this._industrialClusterCreate.close();
    }

    // close createComponent => reload data
    closeCreateComponent() {
        this.isShowCreate = false;
    }

    open() {
        this.isHidden = false;
        this.indCluster = this.service.planningId
        this.service.planningId = ""
        this.loadData(this.indCluster);
    }

    close() {
        this.isHidden = true;
        this.onClose.emit();
    }
}
