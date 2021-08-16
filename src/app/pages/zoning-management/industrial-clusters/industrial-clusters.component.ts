import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProdEqptPetrolService } from '@app/pages/category/shared/services/prod-eqpt-petrol.service';
import { ProdEqptPetrolModel } from '@app/pages/category/shared/models/pro-eqpt-petrol.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { StageModel } from '../shared/models/stage.model';
import { IndustrialClustersModel } from '../shared/models/industrial-clusters.model';
import { IndustrialClustersService } from '@app/pages/zoning-management/shared/services/industrial-clusters.service';
import { BooleanLiteral } from 'typescript';
import { IndustrialClustersCreateComponent } from './industrial-clusters-create/industrial-clusters-create.component';
import { IndustrialClusterDetailComponent } from './industrial-cluster-detail/industrial-cluster-detail.component';

@Component({
    selector: 'industrial-clusters',
    templateUrl: './industrial-clusters.component.html',
    styleUrls: ['./industrial-clusters.component.scss']
})
export class IndustrialClustersComponent implements OnInit {

    /********************************
        **Component hiển thị giao diện**
        **popup giao diện quản lý dạng danh sách cho phân hệ quy hoạch*****
        ********************************/
    @ViewChild(IndustrialClustersCreateComponent) _industrialClusterCreate;
    @ViewChild(IndustrialClusterDetailComponent) _industrialClusterDetail;

    @Input() stageCodeValue: string;
    @Input() checkLoad: BooleanLiteral;
    @Output() onClose = new EventEmitter<object>();

    listIndustrialClusters: IndustrialClustersModel[] = [];

    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';

    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    isHidden: boolean = true;

    isShowCreate: boolean = false;
    isShowDetail: boolean = false;
    checkLoadIndustrialClusterCreate: boolean = false
    checkLoadIndustrialClusterDetail: boolean = false
    //#region target attribute
    actionFormGroup: FormGroup;

    //#endregion

    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    //select
    //industrialDetail: 

    constructor(private router: Router, public toast: ToastrService,
        private routerService: Router, public translate: TranslateService, public stageService: StageService,
        private industrialClustersService: IndustrialClustersService, public activatedRoute: ActivatedRoute) {
            this.activatedRoute.queryParams.subscribe(data => {
                this.page = data.page ? parseInt(data.page) : 1;
                this.searchKey = data.searchKey ? data.searchKey : this.stageCodeValue;
                this.sortOrder = data.sort ? data.sort : "asc";
                this.sortBy = data.sortBy ? data.sortBy : "code";
            })
         }

    ngOnInit(): void {
        //this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    }

    searchData(sortBy: string, sortOrder: string, searchKey: string) {
        try {
            this.industrialClustersService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listIndustrialClusters = result.data;
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            });
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string']
        this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    }

    create() {
        this.openCreateComponent()
        this.checkLoadIndustrialClusterCreate = true
    }

    edit(id: string) {
        this.industrialClustersService.planningId = id
        this.openCreateComponent()
        this.checkLoadIndustrialClusterCreate = true
    }

    detail(id:string){
        this.industrialClustersService.planningId = id
        this.openDetailComponent()
        this.checkLoadIndustrialClusterDetail = true
    }

    delete(id: string) {
        this.title = "zoning-management-ind-cluster-confirmdelete_title";
        this.subTitle = "zoning-management-ind-cluster-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        this.deleteModal.close();
        try {
            this.industrialClustersService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('zoning-management-ind-cluster-delete-success'));
                    this.searchData(this.sortBy, this.sortOrder, this.stageCodeValue);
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
    //#region event emitter
    open() {
        this.isHidden = false;
        this.searchData(this.sortBy, this.sortOrder, this.stageCodeValue);
        console.log(this.stageCodeValue)
    }

    close() {
        this.isHidden = true;
        this.onClose.emit();
    }
    //#endregion

    //#endregion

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
        this.searchData(this.sortBy, this.sortOrder, this.stageCodeValue);
    }

    openDetailComponent() {
        if (!this.isShowDetail) {
            this._industrialClusterDetail.open()
            this.isShowDetail = !this.isShowDetail;
        }
        else this._industrialClusterCreate.close();
    }

    // close createComponent => reload data
    closeDetailComponent() {
        this.isShowDetail = false;
        this.searchData(this.sortBy, this.sortOrder, this.stageCodeValue);
    }
}
