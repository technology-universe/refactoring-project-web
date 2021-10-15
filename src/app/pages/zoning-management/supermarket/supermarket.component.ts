import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { StageModel } from '../shared/models/stage.model';
import { MarketModel } from '../shared/models/market.model';
import { SupermarketCreateComponent } from './supermarket-create/supermarket-create.component';
import { SupermarketService } from '../shared/services/supermarket.service';
import { DetailSupermarketComponent } from './detail-supermarket/detail-supermarket.component';

@Component({
  selector: 'supermarket',
  templateUrl: './supermarket.component.html',
  styleUrls: ['./supermarket.component.scss']
})
export class SupermarketComponent implements OnInit {

  /********************************
    **Component hiển thị thông tin quy hoạch**
    ********************************/
    @ViewChild(SupermarketCreateComponent) _supermarketCreate;
    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(DetailSupermarketComponent) _detailComponent;

    @Input() stageCodeValue: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationMain = new EventEmitter<object>();

    //#region variable constant
    listSupermarket: MarketModel[] = [];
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
    supermarketId: string;
    modeView: string;

    liststageCodes: StageModel[] = []
    stage: string = ''
    passStageCode: string = ''
    //#endregion

    constructor(public toast: ToastrService,
        public translate: TranslateService, public stageService: StageService,
        private supermarketService: SupermarketService, public activatedRoute: ActivatedRoute) {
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
            this.supermarketService.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listSupermarket = result.data;
                    if (this.stage != ''){
                        this.listSupermarket = this.listSupermarket.filter(i => i.stageCode == this.stage)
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
        this.title = "zoning-management-supermarket-confirmdelete_title";
        this.subTitle = "zoning-management-supermarket-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        this.deleteModal.close();
        try {
            this.supermarketService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('zoning-management-supermarket-delete-success'));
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
            widget: "supermarket"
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
                this.supermarketId = "";
                this._supermarketCreate.modeView = "create";
                this._supermarketCreate.supermarketId = this.supermarketId;
            } else if (modeView === "edit") {
                this.supermarketId = id;
                this._supermarketCreate.modeView = "edit";
                this._supermarketCreate.supermarketId = this.supermarketId;
            } else if (modeView === "view") {
                this.supermarketId = "";
                this._supermarketCreate.modeView = "view";
                this._supermarketCreate.isHidden = this.supermarketId;
            }
            this.passStageCode = this.stage
            this._supermarketCreate.passStageCode = this.passStageCode
            this.supermarketService.supermarketId = id
            this._supermarketCreate.open();
            this.isShowCreate = !this.isShowCreate;
        }
        else this._supermarketCreate.close();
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
            this._detailComponent.supermarketId = id
            this.supermarketService.supermarketId = id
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
