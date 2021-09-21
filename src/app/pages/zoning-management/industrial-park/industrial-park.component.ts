import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
//import { IndustrialClustersModel } from '../shared/models/industrial-clusters.model';
import { IndustrialParksModel } from '../shared/models/industrial-parks.model';
//import { industrialParksService } from '@app/pages/zoning-management/shared/services/industrial-clusters.service';
import { IndustrialParksService } from '@app/pages/zoning-management/shared/services/industrial-parks.service';
import { IndustrialParkCreateComponent } from './industrial-park-create/industrial-park-create.component';
// import { IndustrialParkDetailComponent } from './industrial-park-detail/industrial-park-detail.component';
import { StageModel } from '../shared/models/stage.model';
import { DetailParkComponent } from './detail/detail.component';
import { IndustrialParkModel } from '../shared/models/industrial-park.model';
import { IndustrialParkCreateComponent } from './industrial-park-create/industrial-park-create.component';
import { IndustrialParkService } from '../shared/services/industrial-park.service';


@Component({
    selector: 'industrial-park',
    templateUrl: './industrial-park.component.html',
    styleUrls: ['./industrial-park.component.scss']
})
export class IndustrialParkComponent implements OnInit {

  /***********************************************************
    **Component hiển thị thông tin quy hoạch khu công nghiệp**
    **********************************************************/
    @ViewChild(IndustrialParkCreateComponent) _industrialParkCreate;
    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(DetailParkComponent) _detailComponent;

    @Input() stageCodeValue: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationMain = new EventEmitter<object>();

    //#region variable constant
    listIndustrialParks: IndustrialParksModel[] = [];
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
    indParkId: string;
    modeView: string;

    liststageCodes: StageModel[] = []
    stage: string = ''
    passStageCode: string = ''
    //#endregion

    constructor(public toast: ToastrService,
        public translate: TranslateService, public stageService: StageService,
        private industrialParksService: IndustrialParksService, public activatedRoute: ActivatedRoute) {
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
            this.industrialParksService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listIndustrialParks = result.data;
                    if (this.stage != ''){
                        this.listIndustrialParks = this.listIndustrialParks.filter(i => i.stageCode == this.stage)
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
        this.title = "zoning-management-ind-park-confirmdelete_title";
        this.subTitle = "zoning-management-ind-park-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        this.deleteModal.close();
        try {
            this.industrialParksService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('zoning-management-ind-park-delete-success'));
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
            widget: "industrial-park"
        });
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._industrialParkCreate.unHide();
    }
    //#endregion

    //#region create industrial cluster
    openCreateComponent(modeView: string, id?: string) {
        if (!this.isShowCreate) {
            if (modeView === "create") {
                this.indParkId = "";
                this._industrialParkCreate.modeView = "create";
                this._industrialParkCreate.indParkId = this.indParkId;
            } else if (modeView === "edit") {
                this.indParkId = id;
                this._industrialParkCreate.modeView = "edit";
                this._industrialParkCreate.indParkId = this.indParkId;
            } else if (modeView === "view") {
                this.indParkId = id;
                this._industrialParkCreate.modeView = "view";
                this._industrialParkCreate.indParkId = this.indParkId;
            }
            this.passStageCode = this.stage
            this._industrialParkCreate.passStageCode = this.passStageCode
            this._industrialParkCreate.open();
            this.isShowCreate = !this.isShowCreate;
        }
        else this._industrialParkCreate.close();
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

    //#endregion

    openDetailComponent(id: string) {
        if (!this.isShowDetail) {
            this._detailComponent.indParkId = id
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
