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
import { LpgCreateComponent } from './lpg-create/lpg-create.component';
//import { LpgDetailComponent } from './lpg-detail/lpg-detail.component';
import { StageModel } from '../shared/models/stage.model';
import { LpgModel } from '../shared/models/lpg.model';
import { LpgService } from '../shared/services/lpg.service';
import { DetailLpgComponent } from './detail-lpg/detail-lpg.component';

@Component({
  selector: 'lpg',
  templateUrl: './lpg.component.html',
  styleUrls: ['./lpg.component.scss']
})
export class LpgComponent implements OnInit {

  /********************************
    **Component hiển thị thông tin quy hoạch**
    ********************************/
    @ViewChild(LpgCreateComponent) _lpgCreate;
    // @ViewChild(LpgDetailComponent) _lpgDetail;
    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(DetailLpgComponent) _detailComponent;

    @Input() stageCodeValue: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationMain = new EventEmitter<object>();

    //#region variable constant
    listLpg: LpgModel[] = [];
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
    lpgId: string;
    modeView: string;

    liststageCodes: StageModel[] = []
    stage: string = ''
    passStageCode: string = ''
    //#endregion

    constructor(public toast: ToastrService,
        public translate: TranslateService, public stageService: StageService,
        private lpgService: LpgService, public activatedRoute: ActivatedRoute) {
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
            this.lpgService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listLpg = result.data;
                    if (this.stage != ''){
                        this.listLpg = this.listLpg.filter(i => i.stageCode == this.stage)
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
        this.title = "zoning-management-lpg-confirmdelete_title";
        this.subTitle = "zoning-management-lpg-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        this.deleteModal.close();
        try {
            this.lpgService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('zoning-management-lpg-delete-success'));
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
        this.getStage()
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
            widget: "lpg"
        });
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._detailComponent.unHide();
    }
    //#endregion

    //#region create industrial cluster
    openCreateComponent(modeView: string, id?: string) {
        if (!this.isShowCreate) {
            if (modeView === "create") {
                this.lpgId = "";
                this._lpgCreate.modeView = "create";
                this._lpgCreate.lpgId = this.lpgId;
            } else if (modeView === "edit") {
                this.lpgId = id;
                this._lpgCreate.modeView = "edit";
                this._lpgCreate.lpgId = this.lpgId;
            } else if (modeView === "view") {
                this.lpgId = "";
                this._lpgCreate.modeView = "view";
                this._lpgCreate.isHidden = this.lpgId;
            }
            this.passStageCode = this.stage
            this.lpgService.lpgId = id
            this._lpgCreate.passStageCode = this.passStageCode
            this._lpgCreate.open();
            this.isShowCreate = !this.isShowCreate;
        }
        else this._lpgCreate.close();
    }

    closeCreateComponent() {
        this.isShowCreate = false;
        this.searchData(this.sortBy, this.sortOrder, this.searchKey);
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
    
    openDetailComponent(id: string) {
        if (!this.isShowDetail) {
            this._detailComponent.lpgId = id
            this.lpgService.lpgId = id
            this._detailComponent.open() 
            this.isShowDetail = !this.isShowDetail;
        }
        else {
            this._detailComponent.close()
        }
    }

    closeDetailComponent() {
        this.isShowDetail = false
        this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    }

}
