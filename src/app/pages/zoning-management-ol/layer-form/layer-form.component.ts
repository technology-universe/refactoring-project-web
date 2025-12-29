import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { StageService } from '@app/pages/zoning-management-ol/shared/services/stage.service';
import { ChemistryExplosiveService } from '@app/pages/zoning-management-ol/shared/services/chemistry-explosive.service';
import { ElecEnergyService } from '@app/pages/zoning-management-ol/shared/services/elec-energy.service';
import { FoodService } from '@app/pages/zoning-management-ol/shared/services/food.service';
import { IndustrialClustersService } from '@app/pages/zoning-management-ol/shared/services/industrial-clusters.service';
import { IndustrialParkService } from '@app/pages/zoning-management-ol/shared/services/industrial-park.service';
import { LogisticService } from '@app/pages/zoning-management-ol/shared/services/logistic.service';
import { LpgService } from '@app/pages/zoning-management-ol/shared/services/lpg.service';
import { MallService } from '@app/pages/zoning-management-ol/shared/services/mall.service';
import { MarketService } from '@app/pages/zoning-management-ol/shared/services/market.service';
import { MechMetalService } from '@app/pages/zoning-management-ol/shared/services/mech-metal.service';
import { MiningMineralService } from '@app/pages/zoning-management-ol/shared/services/mining-mineral.service';
import { PetrolService } from '@app/pages/zoning-management-ol/shared/services/petrol.service';
import { SupermarketService } from '@app/pages/zoning-management-ol/shared/services/supermarket.service';
import { TradeSectorService } from '@app/pages/zoning-management-ol/shared/services/trade-sector.service';
import { LayerFormCreateComponent } from './layer-form-create/layer-form-create.component';
import { StageModel } from '../shared/models/stage.model';
import { DetailLayerFormComponent } from './detail-layer-form/detail-layer-form.component';
import { LayerFormDetailComponent } from './layer-form-detail/layer-form-detail.component';
import { LayerListService } from '../shared/services/layerlist.service';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { AuthService } from '@core/services/auth/auth.service';
import { Basic } from '@core/lib/basic';
import { LayerFormService } from '@app/pages/zoning-management-ol/shared/services/layer-form.service';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PopupConfig } from '@app/pages/zoning-management-ol/reused/popup-data/poup-data.config';
import { BaseService } from '../shared/services/base.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
    selector: 'layer-form',
    templateUrl: './layer-form.component.html',
    styleUrls: ['./layer-form.component.scss']
})
export class LayerFormComponent implements OnInit {
    /********************************
      **Component hiển thị thông tin quy hoạch**
      ********************************/
    @ViewChild(LayerFormCreateComponent) _create;
    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(DetailLayerFormComponent) _detailComponent;
    @ViewChild(LayerFormDetailComponent) _detailList;

    @Input() stageCodeValue: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() choseLocationMain = new EventEmitter<object>();

    //#region variable
    listPlanning: any[] = [];
    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';

    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    isHidden: boolean = true;

    isShowCreate: boolean = false;
    isShowDetail: boolean = false;

    titleDetele: string;
    subTitleDelete: string;
    notifyDeteleSuccess: string;
    modalType: string;
    modeView: string;
    title: string;
    titleDetail: string;
    titleUpdate: string;
    titleCreate: string;
    services: any;
    layerCode: string;
    layerDetailCode: string;
    objType: string;

    liststageCodes: StageModel[] = []
    stage: string = ''
    passStageCode: string = '';
    layerFields: LayerFieldsModel[] = [];
    listHeader: any[] = [];
    listDataShow: any[] = [];
    _listShow: any[] = PopupConfig.showList;
    //check permission
    objClass: string = '';
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;
    _permissionViewType: PermissionType = PermissionType.view;
    layerSubCode: string;
    //#endregion

    constructor(public toast: ToastrService, private basicServce: BasicService,
        public translate: TranslateService, public stageService: StageService, public activatedRoute: ActivatedRoute,
        private layerListService: LayerListService, private authService: AuthService,
        private chemistryExplosiveService: ChemistryExplosiveService, private elecEnergyService: ElecEnergyService,
        private foodService: FoodService, private industrialClustersService: IndustrialClustersService,
        private industrialParkService: IndustrialParkService, private logisticService: LogisticService,
        private lpgService: LpgService, private mallService: MallService,
        private marketService: MarketService, private mechMetalService: MechMetalService,
        private petrolService: PetrolService, private miningMineralService: MiningMineralService,
        private supermarketService: SupermarketService, private tradeSectorService: TradeSectorService,
        private layerFormService: LayerFormService, private userPermService: UserPermissionService, private baseService: BaseService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : '';
            this.sortOrder = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        })
    }

    ngOnInit(): void {
        this.layerFormService.childEventListner().subscribe(data => {
            if (data.isCall) {
                this.isHidden = true;
            }
        });
        this.layerFormService.parentEventListner().subscribe(data => {
            if (data.isCall) {
                this.isHidden = false;
            }
        });
    }

    checkPermission(objClass: ObjClassModel, type: PermissionType) {
        if (!objClass.id) return false;
        return this.userPermService.checkPermission(objClass, type)
    }

    async getCurrentObjClass() {
        try {
            await this.userPermService.getObjClassByCode(this.objClass, "").toPromise().then(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let data = result.data as ObjClassModel[];
                    for (let oc of data) {
                        if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
                            this.currentObjClass = oc;
                            break;
                        }
                    }
                    if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        } catch (error) {
            this.toast.error(error.message);
        }
    }

    //#region load data & crud data
    searchData(sortBy: string, sortOrder: string, searchKey: string, layerCode: string) {
        try {
            this.listPlanning = [];
            this.services.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listPlanning = result.data;
                    if (this.stage != '') {
                        this.listPlanning = this.listPlanning.filter(i => i.stageCode == this.stage);
                    }
                    this.getLayerFields(layerCode, '');
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            });
        } catch (error) {
            this.toast.error(error.message);
        }
    }

    search($event) {
        this.page = 1;
        this.searchKey = $event['search_string'];
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.layerCode);
    }

    delete(id: string) {
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        this.deleteModal.close();
        try {
            this.services.delete($event.id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.notifyDeteleSuccess);
                    this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.layerCode);
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        } catch (error) {
            this.toast.error(error.message);
        }
    }
    //#endregion

    //#region event emitter
    async open(layerCode: string, layerSubCode: string) {
        this.objClass = layerCode;
        await this.getCurrentObjClass();
        this.layerDetailCode = layerCode;
        this.layerSubCode = layerSubCode
        this.layerCode = layerCode.replace("Detail", "");
        this.isHidden = false;
        this.setTitle(this.layerCode);
        this.getStage();
        this.stage = this.stageCodeValue;
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.layerCode);
    }

    close() {
        this.isHidden = true;
        this.listDataShow = [];
        this.listHeader = [];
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
    openCreateComponent(modeView: string, formCall, planning?: any) {
        if (!this.isShowCreate) {
            if (modeView === "create") {
                this._create.modeView = "create";
            } else if (modeView === "edit") {
                this._create.modeView = "edit";
            } else if (modeView === "view") {
                this._create.modeView = "view";
            }
            let data = {
                service: this.services,
                layerFields: this.layerFields,
                titleDetele: this.translate.instant(this.titleDetele),
                subTitleDelete: this.translate.instant(this.subTitleDelete),
                objType: this.objType,
                layerCode: this.layerDetailCode,
                layerSubCode: this.layerSubCode,
                titleUpdate: this.titleUpdate,
                titleCreate: this.titleCreate,
                planningId: planning ? planning.id : null,
                planningCode: planning ? planning.code : null,
                stageCode: this.stage,
                modeView: modeView,
                formCall: formCall,
                currentObjClass: this.currentObjClass
            }
            this._create.open(data);
            this.isShowCreate = !this.isShowCreate;
        }
        else this._create.close();
    }

    closeCreateComponent($event) {
        this.isShowCreate = false;
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.layerCode);
        if ($event.formCall === 'LayerFormCreate') {
            let planning = {
                id: $event.planningId,
                code: $event.planningCode
            }
            this.isShowDetail = false;
            this.openDetailComponent(planning, 'LayerForm');
        }
    }
    //#endregion create componentgetStage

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
                this.toast.error(error.message);
            })
        } catch (error) {
            this.toast.error(error.message);
        }
    }

    stageChange() {
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.layerCode)
    }
    //#endregion stage

    //#region detail component
    openDetailComponent(planning: any, formCall: string) {
        if (!this.isShowDetail) {
            let data = {
                service: this.services,
                layerFields: this.layerFields,
                titleDetele: this.titleDetele,
                subTitleDelete: this.subTitleDelete,
                objType: this.objType,
                layerCode: this.layerDetailCode,
                layerSubCode: this.layerSubCode,
                titleDetail: this.titleDetail,
                planningId: planning.id,
                planningCode: planning.code,
                formCall: formCall,
                currentObjClass: this.currentObjClass
            }
            this._detailComponent.open(data);
            this.isShowDetail = !this.isShowDetail;
        }
        else {
            this._detailComponent.close();
        }
    }

    closeDetail($event) {
        this.isShowDetail = false
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.layerCode);
    }

    onActionDetail($event) {
        if ($event.action === 'LayerFormCreate') {
            let planning = {
                id: $event.planningId,
                code: $event.planningCode
            }
            this.openCreateComponent('edit', $event.action, planning);
        } else if ($event.action === 'LayerFormDetail') {
            this._detailList.open($event.planningType, $event.planningCode, this.layerDetailCode, this.currentObjClass, this.layerSubCode);
            this._detailComponent.close();
            this.isShowDetail = false;
        }
    }
    //#endregion detail component

    //#region detail list
    closeDetailList() {
        this._create.loadData()
        this.searchData(this.sortBy, this.sortOrder, this.searchKey, this.layerCode);
    }
    //#endregion

    //#region layer field and set service & title
    getLayerFields(layerCode, layerSubCode) {
        this.listDataShow = [];
        this.layerFields = [];
        this.listHeader = [];
        try {
            this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.layerFields = result.data as LayerFieldsModel[];
                    this.layerFields = result.data.filter(item => item.allowShare === 1);
                    for (let i = 0; i < this.layerFields.length; i++) {
                        if (this._listShow.some(item => layerCode.toLowerCase() === item.layer.toLowerCase())) {
                            for (let j = 0; j < this._listShow.length; j++) {
                                if (layerCode.toLowerCase() == this._listShow[j].layer.toLowerCase() && this.layerFields[i].code.toLowerCase() == this._listShow[j].col.toLowerCase()) {
                                    this.listHeader.push(this.layerFields[i]);
                                }
                            }
                        } else {
                            this.listHeader = this.layerFields.filter(field => field?.[ObjectFieldShowType.List]);
                        }
                    }
                    for (let i = 0; i < this.listHeader.length; i++) {
                        let code = Basic.lowercaseFirstLetter(this.listHeader[i].code);
                        this.listDataShow.push({
                            code: code,
                            dataType: this.listHeader[i].dataType,
                        });
                    }
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        } catch (error) {
            this.toast.error(error.message);
        }
    }

    setTitle(layerCode: string) {
        this.layerCode = layerCode;
        switch (layerCode) {
            case "ITPIndustrialCluster":
                this.title = this.translate.instant('zoning-management-industrial-cluster');
                this.titleDetail = this.translate.instant('zoning-management-ind-cluster-detail');
                this.titleUpdate = this.translate.instant('zoning-management-ind-cluster-update');
                this.titleCreate = this.translate.instant('zoning-management-ind-cluster-create');
                this.services = this.industrialClustersService;
                this.titleDetele = "zoning-management-ind-cluster-confirmdelete_title";
                this.subTitleDelete = "zoning-management-ind-cluster-confirmdelete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-ind-cluster-delete-success');
                this.objType = 'IndustrialClustersType';
                break;
            case "ITPIndustrialPark":
                this.title = this.translate.instant('zoning-management-industrial-park');
                this.titleDetail = this.translate.instant('zoning-management-ind-park-detail');
                this.titleCreate = this.translate.instant('zoning-management-ind-park-create');
                this.titleUpdate = this.translate.instant('zoning-management-ind-park-update');
                this.services = this.industrialParkService;
                this.titleDetele = "zoning-management-ind-park-confirmdelete_title";
                this.subTitleDelete = "zoning-management-ind-park-confirmdelete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-ind-park-delete-success');
                this.objType = 'IndustrialParksType';
                break;
            case "ITPMarket":
                this.title = this.translate.instant('zoning-management-market');
                this.titleDetail = this.translate.instant('zoning-management-market-detail');
                this.titleCreate = this.translate.instant('zoning-management-market-create');
                this.titleUpdate = this.translate.instant('zoning-management-market-update');
                this.services = this.marketService;
                this.titleDetele = "zoning-management-market-confirmdelete_title";
                this.subTitleDelete = "zoning-management-market-confirmdelete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-market-delete-success');
                this.objType = 'MarketTypeDetail';
                break;
            case "ITPSuperMarket":
                this.title = this.translate.instant('zoning-management-supermarket');
                this.titleDetail = this.translate.instant('zoning-management-supermarket-detail');
                this.titleCreate = this.translate.instant('zoning-management-supermarket-create');
                this.titleUpdate = this.translate.instant('zoning-management-supermarket-update');
                this.services = this.supermarketService;
                this.titleDetele = "zoning-management-supermarket-confirmdelete_title";
                this.subTitleDelete = "zoning-management-supermarket-confirmdelete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-supermarket-delete-success');
                this.objType = 'SuperMarketTypeDetail';
                break;
            case "ITPMall":
                this.title = this.translate.instant('zoning-management-mall');
                this.titleDetail = this.translate.instant('zoning-management-mall-detail');
                this.titleCreate = this.translate.instant('zoning-management-mall-create');
                this.titleUpdate = this.translate.instant('zoning-management-mall-update');
                this.services = this.mallService;
                this.titleDetele = "zoning-management-mall-confirmdelete_title";
                this.subTitleDelete = "zoning-management-mall-confirmdelete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-mall-delete-success');
                this.objType = 'MallType';
                break;
            case "ITPBusinessLPG":
                this.title = this.translate.instant('zoning-management-lpg');
                this.titleDetail = this.translate.instant('zoning-management-lpg-detail');
                this.titleCreate = this.translate.instant('zoning-management-lpg-create');
                this.titleUpdate = this.translate.instant('zoning-management-lpg-update');
                this.services = this.lpgService;
                this.titleDetele = "zoning-management-lpg-confirmdelete_title";
                this.subTitleDelete = "zoning-management-lpg-confirmdelete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-lpg-delete-success');
                this.objType = '';
                break;
            case "ITPPetrol":
                this.title = this.translate.instant('zoning-management-petrol');
                this.titleDetail = this.translate.instant('zoning-management-petrol-detail');
                this.titleCreate = this.translate.instant('zoning-management-petrol-create');
                this.titleUpdate = this.translate.instant('zoning-management-petrol-update');
                this.services = this.petrolService;
                this.titleDetele = "zoning-management-petrol-confirmdelete_title";
                this.subTitleDelete = "zoning-management-petrol-confirmdelete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-petrol-delete-success');
                this.objType = 'PetrolTypeDetail';
                break;
            case "ITPTradeSector":
                this.title = this.translate.instant('zoning-management-trade-sector');
                this.titleDetail = this.translate.instant('zoning-management-trade-sector-detail');
                this.titleCreate = this.translate.instant('zoning-management-trade-sector-create');
                this.titleUpdate = this.translate.instant('zoning-management-trade-sector-update');
                this.services = this.tradeSectorService;
                this.titleDetele = "zoning-management-trade-sector-confirm-delete_title";
                this.subTitleDelete = "zoning-management-trade-sector-confirm_delete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-trade-sector-delete-success');
                this.objType = '';
                break;
            case "ITPElectricityEnergy":
                this.title = this.translate.instant('zoning-management-electricity-energy');
                this.titleDetail = this.translate.instant('zoning-management-electricity-energy-detail');
                this.titleCreate = this.translate.instant('zoning-management-electricity-energy-create');
                this.titleUpdate = this.translate.instant('zoning-management-electricity-energy-update');
                this.services = this.elecEnergyService;
                this.titleDetele = "zoning-management-electricity-energy-confirm-delete_title";
                this.subTitleDelete = "zoning-management-electricity-energy-confirm_delete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-electricity-energy-delete-success');
                this.objType = '';
                break;
            case "ITPLogistic":
                this.title = this.translate.instant('zoning-management-logistics-service');
                this.titleDetail = this.translate.instant('zoning-management-logistics-service-detail');
                this.titleCreate = this.translate.instant('zoning-management-logistics-service-create');
                this.titleUpdate = this.translate.instant('zoning-management-logistics-service-update');
                this.services = this.logisticService;
                this.titleDetele = "zoning-management-logistics-service-confirm-delete_title";
                this.subTitleDelete = "zoning-management-logistics-service-confirm_delete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-logistics-service-delete-success');
                this.objType = '';
                break;
            case "ITPMechMetal":
                this.title = this.translate.instant('zoning-management-mechanical-metallurgical');
                this.titleDetail = this.translate.instant('zoning-management-mechanical-metallurgical-detail');
                this.titleCreate = this.translate.instant('zoning-management-mechanical-metallurgical-create');
                this.titleUpdate = this.translate.instant('zoning-management-mechanical-metallurgical-update');
                this.services = this.mechMetalService;
                this.titleDetele = "zoning-management-mechanical-metallurgical-confirm-delete_title";
                this.subTitleDelete = "zoning-management-mechanical-metallurgical-confirm_delete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-mechanical-metallurgical-delete-success');
                this.objType = '';
                break;
            case "ITPFood":
                this.title = this.translate.instant('zoning-management-food');
                this.titleDetail = this.translate.instant('zoning-management-food-detail');
                this.titleCreate = this.translate.instant('zoning-management-food-create');
                this.titleUpdate = this.translate.instant('zoning-management-food-update');
                this.services = this.foodService;
                this.titleDetele = "zoning-management-food-confirm-delete_title";
                this.subTitleDelete = "zoning-management-food-confirm_delete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-food-delete-success');
                this.objType = '';
                break;
            case "ITPMiningMineral":
                this.title = this.translate.instant('zoning-management-mining-mineral');
                this.titleDetail = this.translate.instant('zoning-management-mining-mineral-detail');
                this.titleCreate = this.translate.instant('zoning-management-mining-mineral-create');
                this.titleUpdate = this.translate.instant('zoning-management-mining-mineral-update');
                this.services = this.miningMineralService;
                this.titleDetele = "zoning-management-mining-mineral-confirm-delete_title";
                this.subTitleDelete = "zoning-management-mining-mineral-confirm_delete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-mining-mineral-delete-success');
                this.objType = '';
                break;
            case "ITPChemistryExplosive":
                this.title = this.translate.instant('zoning-management-chemistry-explosives');
                this.titleDetail = this.translate.instant('zoning-management-chemistry-explosives-detail');
                this.titleCreate = this.translate.instant('zoning-management-chemistry-explosives-create');
                this.titleUpdate = this.translate.instant('zoning-management-chemistry-explosives-update');
                this.services = this.chemistryExplosiveService;
                this.titleDetele = "zoning-management-chemistry-explosives-confirm-delete_title";
                this.subTitleDelete = "zoning-management-chemistry-explosives-confirm_delete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('zoning-management-chemistry-explosives-delete-success');
                this.objType = '';
                break;
            default:
                const objClassName = this.basicServce.getObjClassNameByCode(this.layerDetailCode);
                this.baseService.objClassCode = layerCode;
                this.title = objClassName;
                this.titleDetail = this.translate.instant('global_detail');
                this.titleCreate = this.translate.instant('global_create');
                this.titleUpdate = this.translate.instant('global_update');
                this.services = this.baseService;
                this.titleDetele = "global_delete_title";
                this.subTitleDelete = "global_delete_subtitle";
                this.notifyDeteleSuccess = this.translate.instant('global_delete_success');
                this.objType = '';
                break;
        }
    }
    //#endregion
}
