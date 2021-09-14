import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { IndustrialClustersModel } from '../shared/models/industrial-clusters.model';
import { IndustrialClustersService } from '@app/pages/zoning-management/shared/services/industrial-clusters.service';
import { IndustrialClustersCreateComponent } from './industrial-clusters-create/industrial-clusters-create.component';
import { StageModel } from '../shared/models/stage.model';

@Component({
    selector: 'industrial-clusters',
    templateUrl: './industrial-clusters.component.html',
    styleUrls: ['./industrial-clusters.component.scss']
})
export class IndustrialClustersComponent implements OnInit {
    /*****************************************
    **Component hiển thị thông tin quy hoạch**
    ******************************************/
    @ViewChild(IndustrialClustersCreateComponent) _industrialClusterCreate;
    @ViewChild(ConfirmModalComponent) deleteModal;

    @Input() stageCodeValue: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationMain = new EventEmitter<object>();

    //#region variable constant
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
    actionFormGroup: FormGroup;

    title: string;
    subTitle: string;
    modalType: string;
    indCltCode: string;
    modeView: string;

    liststageCodes: StageModel[] = []
    stage: string = ''
    passStageCode: string = ''
    //#endregion

    constructor(public toast: ToastrService,
        public translate: TranslateService, public stageService: StageService,
        private industrialClustersService: IndustrialClustersService, public activatedRoute: ActivatedRoute) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : '';
            this.sortOrder = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        })
    }

    ngOnInit(): void {
    }

    //#region load data & crud data
    searchData(sortBy: string, sortOrder: string, searchKey: string) {
        try {
            this.industrialClustersService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listIndustrialClusters = result.data;
                    if (this.stage != ''){
                        this.listIndustrialClusters = this.listIndustrialClusters.filter(i => i.stageCode == this.stage)
                    }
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
                    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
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
    //#endregion

    //#region event emitter
    open() {
        this.isHidden = false;
        this.getStage();
        //
        this.stage = this.stageCodeValue
        //
        this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    }

    close() {
        this.isHidden = true;
        this.onClose.emit();
    }

    back() {
        this.close();
    }

    choseLocation() {
        this.choseLocationMain.emit({
            widget: "industrial-cluster"
        });
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._industrialClusterCreate.unHide();
    }
    //#endregion

    //#region create industrial cluster
    openCreateComponent(modeView: string, id?: string) {
        if (!this.isShowCreate) {
            if (modeView === "create") {
                this.indCltCode = "";
                this._industrialClusterCreate.modeView = "create";
                this._industrialClusterCreate.isShowDetail = false;
                this._industrialClusterCreate.indCltCode = this.indCltCode;
            } else if (modeView === "edit") {
                this.indCltCode = id;
                this._industrialClusterCreate.modeView = "edit";
                this._industrialClusterCreate.isShowDetail = false;
                this._industrialClusterCreate.indCltCode = this.indCltCode;
            } else if (modeView === "view") {
                this.indCltCode = id;
                this._industrialClusterCreate.modeView = "view";
                this._industrialClusterCreate.isShowDetail = true
                this._industrialClusterCreate.indCltCode = this.indCltCode;
            }
            this.passStageCode = this.stage
            this._industrialClusterCreate.passStageCode = this.passStageCode
            this._industrialClusterCreate.open();
            this.isShowCreate = !this.isShowCreate;
        }
        else this._industrialClusterCreate.close();
    }

    closeCreateComponent() {
        this.isShowCreate = false;
        this.searchData(this.sortBy, this.sortOrder, this.searchKey);
        this._industrialClusterCreate.isShowDetail = false;
        this.disableAll(false);
    }

    getStage() {
        try {
            this.stageService.getList('name', 'desc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.liststageCodes = result.data
                }
                else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    stageChange() {
        this.searchData(this.sortBy, this.sortOrder, this.searchKey)
    }

    disableAll(check: boolean) {
        let inputs = document.querySelectorAll("input");
        inputs.forEach(a => {
            a.disabled = check;
        })

        let selects = document.querySelectorAll("select");
        selects.forEach(s => {
            s.disabled = check;
        })
    }
    //#endregion
}
