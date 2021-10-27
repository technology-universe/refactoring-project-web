import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
//import { MarketCreateComponent } from './market-create/market-create.component';
import { LayerFormCreateComponent } from './layer-form-create/layer-form-create.component';
// import { MarketDetailComponent } from './market-detail/market-detail.component';
import { LayerFormDetailComponent } from './layer-form-detail/layer-form-detail.component';
import { StageModel } from '../shared/models/stage.model';
import { MarketModel } from '../shared/models/market.model';
//import { MarketService } from '../shared/services/market.service';
import { LayerFormService } from '../shared/services/layer-form.service';
//import { DetailMarketComponent } from './detail-market/detail-market.component';
import { DetailLayerFormComponent } from './detail-layer-form/detail-layer-form.component';
import { LayerListService } from '../shared/services/layerlist.service';
import { LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { AuthService } from '@core/services/auth/auth.service';
import { Basic } from '@core/lib/basic';

@Component({
    selector: 'layer-form',
    templateUrl: './layer-form.component.html',
    styleUrls: ['./layer-form.component.scss']
})
export class LayerFormComponent implements OnInit {
    /********************************
      **Component hiển thị thông tin quy hoạch**
      ********************************/
    @ViewChild(LayerFormCreateComponent) _marketCreate;
    @ViewChild(LayerFormDetailComponent) _marketDetail;
    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(DetailLayerFormComponent) _detailComponent;

    @Input() stageCodeValue: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationMain = new EventEmitter<object>();

    //#region variable
    listMarket: MarketModel[] = [];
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

    titleDetele: string;
    subTitleDelete: string;
    modalType: string;
    marketId: string;
    modeView: string;
    title: string;

    liststageCodes: StageModel[] = []
    stage: string = ''
    passStageCode: string = '';
    layerFields: LayerFieldsModel[] = [];
    listHeader: any;
    listDataShow: any[] = [];
    //#endregion

    constructor(public toast: ToastrService,
        public translate: TranslateService, public stageService: StageService,
        private marketService: LayerFormService, public activatedRoute: ActivatedRoute,
        private layerListService: LayerListService, private authService: AuthService) {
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
    searchData(sortBy: string, sortOrder: string, searchKey: string, layerCode: string) {
        try {
            this.marketService.getList(sortBy, sortOrder, searchKey, layerCode).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listMarket = result.data; console.log({ listMarket: this.listMarket });
                    if (this.stage != '') {
                        this.listMarket = this.listMarket.filter(i => i.stageCode == this.stage);
                    }
                    this.getLayerFields(layerCode, '');
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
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
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, 'ITPMarket');
    }

    delete(id: string) {
        this.titleDetele = "zoning-management-market-confirmdelete_title";
        this.subTitleDelete = "zoning-management-market-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        this.deleteModal.close();
        try {
            this.marketService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant('zoning-management-market-delete-success'));
                    this.searchData(this.sortBy, this.sortOrder, this.searchKey, 'ITPMarket');
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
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
    open(layerCode: string) {
        layerCode = layerCode.replace("Detail", "");
        console.log(layerCode);
        this.isHidden = false;
        this.setTitle(layerCode);
        this.getStage();
        layerCode = 'ITPMarket';
        this.stage = this.stageCodeValue;
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, layerCode);
    }

    close() {
        this.isHidden = true;
        this.listDataShow = [];
        this.onClose.emit();
    }

    back() {
        this.close();
    }

    choseLocation() {
        this.choseLocationMain.emit({
            widget: "market"
        });
        this.isHidden = true;
    }

    unHide() {
        this.isHidden = false;
        this._detailComponent.unHide();
    }
    //#endregion event emitter

    //#region create component
    openCreateComponent(modeView: string, id?: string) {
        if (!this.isShowCreate) {
            if (modeView === "create") {
                this.marketId = "";
                this._marketCreate.modeView = "create";
                this._marketCreate.marketId = this.marketId;
            } else if (modeView === "edit") {
                this.marketId = id;
                this._marketCreate.modeView = "edit";
                this._marketCreate.marketId = this.marketId;
            } else if (modeView === "view") {
                this.marketId = "";
                this._marketCreate.modeView = "view";
                this._marketCreate.isHidden = this.marketId;
            }
            this.passStageCode = this.stage
            this._marketCreate.passStageCode = this.passStageCode
            this.marketService.marketId = id
            this._marketCreate.open();
            this.isShowCreate = !this.isShowCreate;
        }
        else this._marketCreate.close();
    }

    closeCreateComponent() {
        this.isShowCreate = false;
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, 'ITPMarket');
    }
    //#endregion create component

    //#region stage
    getStage() {
        try {
            this.stageService.getList('name', 'desc', '').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.liststageCodes = result.data;
                }
                else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    stageChange() {
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, 'ITPMarket')
    }
    //#endregion stage

    //#region detail component
    openDetailComponent(id: string) {
        if (!this.isShowDetail) {
            this._detailComponent.marketId = id;
            this.marketService.marketId = id;
            this._detailComponent.open();
            this.isShowDetail = !this.isShowDetail;
        }
        else {
            this._detailComponent.close()
        }
    }

    closeDetailComponent() {
        this.isShowDetail = false
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, 'ITPMarket');
    }
    //#endregion detail component

    getLayerFields(layerCode, layerSubCode, getFieldZoning?) {
        this.listDataShow = [];
        try {
            this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.layerFields = result.data as LayerFieldsModel[];
                    // check allow share
                    this.layerFields = result.data.filter(item => item.allowShare === 1);
                    //   if (getFieldZoning) {
                    //     this.checkNotSharingZoningFields(this.layerFields);
                    //   } else {
                    //     this.checkNotSharingFields(this.layerFields);
                    //   }

                    this.listHeader = this.layerFields.filter(item => item.required === 3);

                    for (let i = 0; i < this.listHeader.length; i++) {
                        let code = Basic.lowercaseFirstLetter(this.listHeader[i].code);
                        this.listDataShow.push(code);
                    }
                    console.log({ layerFields: this.layerFields, listHeader: this.listHeader, listDataShow: this.listDataShow });
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    setTitle(layerCode: string) {
        switch (layerCode) {
            case "ITPIndustrialCluster":
                this.title = this.translate.instant('zoning-management-industrial-cluster');
                break;
            case "ITPIndustrialPark":
                this.title = this.translate.instant('zoning-management-industrial-park');
                break;
            case "ITPMarketDetail":
                this.title = this.translate.instant('zoning-management-market');
                break;
            case "ITPSuperMarket":
                this.title = this.translate.instant('zoning-management-supermarket');
                break;
            case "ITPMall":
                this.title = this.translate.instant('zoning-management-mall');
                break;
            case "ITPBusinessLPG":
                this.title = this.translate.instant('zoning-management-lpg');
                break;
            case "ITPPetrol":
                this.title = this.translate.instant('zoning-management-petrol');
                break;
            case "ITPElectricityAndEnergy":
                this.title = this.translate.instant('zoning-management-electricity-energy');
                break;
            case "ITPLogisticsService":
                this.title = this.translate.instant('zoning-management-logistics-service');
                break;
            case "ITPMechanicalAndMetallurgical":
                this.title = this.translate.instant('zoning-management-mechanical-metallurgical');
                break;
            case "ITPFood":
                this.title = this.translate.instant('zoning-management-food');
                break;
            case "ITPMiningAndMineral":
                this.title = this.translate.instant('zoning-management-mining-mineral');
                break;
            case "ITPChemistryAndExplosives":
                this.title = this.translate.instant('zoning-management-chemistry-explosivess');
                break;

            default:
                break;
        }
    }
}
