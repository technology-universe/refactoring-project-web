import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerListModel, LayerEditorModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { FormSubscribedModel } from '../shared/models/extended-management.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/pages/zoning-management/widgets/selectbox-w-search/selectbox-w-search.component';
import { FormComponent } from './form/form.component';
import { MapPlanningResultsComponent } from './map/map.component';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { StageModel } from '@app/pages/zoning-management/shared/models/stage.model';
import { MallService } from '@app/pages/zoning-management/shared/services/mall.service';
import { ChemistryExplosiveService } from '@app/pages/zoning-management/shared/services/chemistry-explosive.service';
import { ElecEnergyService } from '@app/pages/zoning-management/shared/services/elec-energy.service';
import { FoodService } from '@app/pages/zoning-management/shared/services/food.service';
import { IndustrialClustersService } from '@app/pages/zoning-management/shared/services/industrial-clusters.service';
import { IndustrialParkService } from '@app/pages/zoning-management/shared/services/industrial-park.service';
import { LogisticService } from '@app/pages/zoning-management/shared/services/logistic.service';
import { LpgService } from '@app/pages/zoning-management/shared/services/lpg.service';
import { MarketService } from '@app/pages/zoning-management/shared/services/market.service';
import { MechMetalService } from '@app/pages/zoning-management/shared/services/mech-metal.service';
import { MiningMineralService } from '@app/pages/zoning-management/shared/services/mining-mineral.service';
import { PetrolService } from '@app/pages/zoning-management/shared/services/petrol.service';
import { SupermarketService } from '@app/pages/zoning-management/shared/services/supermarket.service';
import { TradeSectorService } from '@app/pages/zoning-management/shared/services/trade-sector.service';
import { MapService } from '@app/pages/zoning-management/shared/services/map.service';


@Component({
  selector: 'selection-header-zoning',
  templateUrl: './selection-header-zoning.component.html',
  styleUrls: ['./selection-header-zoning.component.scss']
})
export class SelectionHeaderZoningComponent implements OnInit {
  /*Chọn giai đoạn và dự án quy hoạch ứng với giai đoạn*/

  @ViewChild("selectboxDataLayerId") _selectboxDataLayer: SelectboxWSearchComponent;
  @ViewChild("selectboxEnterpriseId") _selectboxEnterprise: SelectboxWSearchComponent;
  @ViewChild(FormComponent) _formComponent: FormComponent;
  @ViewChild(MapPlanningResultsComponent) _mapComponent: MapPlanningResultsComponent;

  isHiddenMap: boolean = true;
  isSelectedEnterprise: boolean = false;

  selectionLayer: LayerListModel = new LayerListModel;
  selectionStage: StageModel = new StageModel;
  selectionPlanning: any = {};

  listDataLayers: LayerListModel[] = [];
  listEnterprises: any = [];
  listStage: StageModel[] = [];
  listPlanning: any[] = [];

  constructor(public authService: AuthService, readonly mapService: MapService, public layerListService: LayerListService, private toast: ToastrService,
    private stageService: StageService, private mallService: MallService,
    private chemistryExplosiveService: ChemistryExplosiveService, private elecEnergyService: ElecEnergyService,
    private foodService: FoodService, private industrialClustersService: IndustrialClustersService,
    private industrialParkService: IndustrialParkService, private logisticService: LogisticService,
    private lpgService: LpgService, private marketService: MarketService, private mechMetalService: MechMetalService,
    private miningMineralService: MiningMineralService, private petrolService: PetrolService,
    private supermarketService: SupermarketService, private tradeSectorService: TradeSectorService) {
  }

  ngOnInit(): void {
    this.getStageList();
  }

  //#region main func
  getStageList() {
    try {
      this.stageService.getList("code", "desc", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listStage = result.data as StageModel[];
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

  showMap(data: FormSubscribedModel) {
    this.isHiddenMap = false;
    this._mapComponent.subscribedFromSelectionEnterprise(data);
  }

  backToForm(data) {
    this.isHiddenMap = true;
    // console.log({datatoForm: data});
    // this._formComponent.subscribedFromSelectionEnterprise(data);
  }

  toggleShowHide() {
    this.isHiddenMap = !this.isHiddenMap;
  }

  refreshStage() {
    this.selectionStage = new StageModel;
    this.selectionPlanning = {};
    this._selectboxDataLayer.refresh();
    this.refreshPlanning();
  }

  refreshPlanning() {
    this._selectboxEnterprise.refresh();
    this.isSelectedEnterprise = false;
    this.isHiddenMap = true;
    // 
  }

  //#endregion

  //#region Event 
  subscribeFromSelectionExtended(data: ObjClassEvent) {
    this.selectionLayer = data.objClass;
    this.refreshStage();
  }

  onSelectStage($event) {
    this.selectionStage = $event.data;
    this.refreshPlanning();
    this.getPlanningList("stageCode", "asc", $event.data.code);
  }

  onSelectPlanning(planning: any) {
    // console.log(planning)
    
    this.selectionPlanning = planning.data;
    this.isSelectedEnterprise = true;
    let data = {
      layer: this.selectionLayer,
      stage: this.selectionStage,
      planning: this.selectionPlanning
    } // as FormSubscribedModel;
    let layerObjClass = new LayerEditorModel();
    layerObjClass.code = this.selectionLayer.code;
    layerObjClass.name = this.selectionLayer.name;
    // thêm hàm lấy dữ liệu ở chỗ này hoặc truyền dữ liệu qua bên kia rồi lấy lên
    console.log({palningcode: this.selectionPlanning.code})
    this.mapService.getResultPlanning(this.selectionPlanning.code, [layerObjClass]).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data //as ClickResultModel;
        if (data.data) {
          console.log({getResult: data.data})
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.statusText);
    });

    this.backToForm(data);
  }
  //#endregion

  //#region get planning code by stage
  getPlanningList(sortBy: string, sortOrder: string, searchKey: string,) {
    try {
      let service: any;
      switch (this.selectionLayer.code) {
        case "ITPIndustrialClusterDetail":
          service = this.industrialClustersService;
          break;
        case "ITPIndustrialParkDetail":
          service = this.industrialParkService;
          break;
        case "ITPMarketDetail":
          service = this.marketService;
          break;
        case "ITPSuperMarketDetail":
          service = this.supermarketService;
          break;
        case "ITPMallDetail":
          service = this.mallService;
          break;
        case "ITPPetrolDetail":
          service = this.petrolService;
          break;
        case "ITPBusinessLPGDetail":
          service = this.lpgService;
          break;
        case "ITPTradeSectorDetail":
          service = this.tradeSectorService;
          break;
        case "ITPElectricityEnergyDetail":
          service = this.elecEnergyService;
          break;
        case "ITPLogisticDetail":
          service = this.logisticService;
          break;
        case "ITPFoodDetail":
          service = this.foodService;
          break;
        case "ITPMiningMineralDetail":
          service = this.miningMineralService;
          break;
        case "ITPChemistryExplosiveDetail":
          service = this.chemistryExplosiveService;
          break;
        case "ITPMechMetalDetail":
          service = this.mechMetalService;
          break;
        default:
          service = this.marketService;
          break;
      }
      service.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPlanning = result.data;
          // console.log({listPlanning: this.listPlanning});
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
  //#endregion
}
