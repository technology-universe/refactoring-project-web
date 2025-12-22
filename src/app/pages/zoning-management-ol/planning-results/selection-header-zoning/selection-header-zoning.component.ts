import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerListModel, LayerEditorModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/pages/zoning-management-ol/widgets/selectbox-w-search/selectbox-w-search.component';
import { FormComponent } from './form/form.component';
import { StageService } from '@app/pages/zoning-management-ol/shared/services/stage.service';
import { StageModel } from '@app/pages/zoning-management-ol/shared/models/stage.model';
import { MallService } from '@app/pages/zoning-management-ol/shared/services/mall.service';
import { ChemistryExplosiveService } from '@app/pages/zoning-management-ol/shared/services/chemistry-explosive.service';
import { ElecEnergyService } from '@app/pages/zoning-management-ol/shared/services/elec-energy.service';
import { FoodService } from '@app/pages/zoning-management-ol/shared/services/food.service';
import { IndustrialClustersService } from '@app/pages/zoning-management-ol/shared/services/industrial-clusters.service';
import { IndustrialParkService } from '@app/pages/zoning-management-ol/shared/services/industrial-park.service';
import { LogisticService } from '@app/pages/zoning-management-ol/shared/services/logistic.service';
import { LpgService } from '@app/pages/zoning-management-ol/shared/services/lpg.service';
import { MarketService } from '@app/pages/zoning-management-ol/shared/services/market.service';
import { MechMetalService } from '@app/pages/zoning-management-ol/shared/services/mech-metal.service';
import { MiningMineralService } from '@app/pages/zoning-management-ol/shared/services/mining-mineral.service';
import { PetrolService } from '@app/pages/zoning-management-ol/shared/services/petrol.service';
import { SupermarketService } from '@app/pages/zoning-management-ol/shared/services/supermarket.service';
import { TradeSectorService } from '@app/pages/zoning-management-ol/shared/services/trade-sector.service';
import { MapService } from '@app/core/map/services/map.service';
import { Basic } from '@core/lib/basic';
import { saveAs } from 'file-saver';
import { BaseService } from '../../shared/services/base.service';

@Component({
  selector: 'selection-header-zoning',
  templateUrl: './selection-header-zoning.component.html',
  styleUrls: ['./selection-header-zoning.component.scss']
})
export class SelectionHeaderZoningComponent implements OnInit {
  /*Chọn giai đoạn và dự án quy hoạch ứng với giai đoạn*/

  @ViewChild("selectboxStage") _selectboxStage: SelectboxWSearchComponent;
  @ViewChild("selectboxZoning") _selectboxZoning: SelectboxWSearchComponent;
  @ViewChild(FormComponent) _formComponent: FormComponent;

  isSelectedZoning: boolean = false;

  selectionLayer: LayerListModel = new LayerListModel;
  selectionStage: StageModel = new StageModel;
  selectionPlanning: any = {};

  listDataLayers: LayerListModel[] = [];
  listEnterprises: any = [];
  listStage: StageModel[] = [];
  listPlanning: any[] = [];
  listStatistical: any[] = [];
  statisticType: number = 1;
  // THÊM BIẾN NÀY
  showExportDropdown = false;
  constructor(
    public authService: AuthService,
    readonly mapService: MapService,
    public layerListService: LayerListService,
    private toast: ToastrService,
    private stageService: StageService,
    private mallService: MallService,
    private chemistryExplosiveService: ChemistryExplosiveService,
    private elecEnergyService: ElecEnergyService,
    private foodService: FoodService,
    private industrialClustersService: IndustrialClustersService,
    private industrialParkService: IndustrialParkService,
    private logisticService: LogisticService,
    private lpgService: LpgService,
    private marketService: MarketService,
    private mechMetalService: MechMetalService,
    private miningMineralService: MiningMineralService,
    private petrolService: PetrolService,
    private supermarketService: SupermarketService,
    private tradeSectorService: TradeSectorService,
    private baseService: BaseService) {
  }

  ngOnInit(): void {
    this.getStageList();
    this.initStatis();
    this.getPlanningList("stageCode", "asc", "");
  }

  // THÊM METHOD NÀY
  toggleExportDropdown(event: Event): void {
    event.stopPropagation();
    this.showExportDropdown = !this.showExportDropdown;
  }
  //#region main func
  getStageList() {
    try {
      this.stageService.getList("code", "desc", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listStage = result.data as StageModel[];
          const stage = new StageModel;
          stage.code = "";
          stage.id = "";
          stage.name = "Tất cả"
          this.listStage.unshift(stage);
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

  initStatis() {
    this.listStatistical = [{ code: 1, name: "Tổng hợp thực hiện quy hoạch" },
    //{ code: 2, name: "Số lượng quy hoạch đã có trên hiện trạng" },
    //{ code: 3, name: "Số lượng quy hoạch chưa đưa vào sử dụng" }
    ]
  }

  backToForm(data) {
    this._formComponent.subscribedFromSelectionEnterprise(data);
  }

  refreshStage() {
    this.selectionStage = new StageModel;
    this.selectionPlanning = {};
    this._selectboxStage.refresh();
    this.refreshPlanning();
  }

  refreshPlanning() {
    this._selectboxZoning.refresh();
    this.isSelectedZoning = false;
    // 
  }

  //#endregion

  //#region Event 
  subscribeFromSelectionExtended(data: ObjClassEvent) {
    this.selectionLayer = data.objClass;
    this.refreshStage();
    this.getPlanningList("stageCode", "asc", "");
  }

  onSelectStage($event) {
    this.selectionStage = $event.data;
    this.refreshPlanning();
    this.getPlanningList("stageCode", "asc", $event.data.code);
  }

  onSelectPlanning(planning: any) {
    this.selectionPlanning = planning.data;
    this.isSelectedZoning = true;
    let layerObjClass = new LayerEditorModel();
    layerObjClass.code = this.selectionLayer.code;
    layerObjClass.name = this.selectionLayer.name;
    layerObjClass.subCode = this.selectionLayer.subCode
    // Số lượng quy hoạch có trên hiện trạng
    // Số lượng quy hoạch chưa đưa vào sử dụng
    if (this.statisticType == 1) {
      this.mapService.getResultPlanning(this.selectionPlanning.code, [layerObjClass]).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data;
          if (data.data) {
            let result = {
              layer: this.selectionLayer,
              stage: this.selectionStage,
              planning: this.selectionPlanning,
              data: data,
              statisticType: this.statisticType
            }
            this.backToForm(result);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } else if (this.statisticType == 2) {
      this.mapService.getResultCurrentData(this.selectionPlanning.code, [layerObjClass]).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data;
          if (data.data) {
            let result = {
              layer: this.selectionLayer,
              stage: this.selectionStage,
              planning: this.selectionPlanning,
              data: data,
              statisticType: this.statisticType
            }
            this.backToForm(result);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    }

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
          this.baseService.objClassCode = this.selectionLayer.code.replace("Detail", "");
          service = this.baseService;
          break;
      }

      this.listPlanning = [];
      if (!this.selectionLayer.code) return;
      service.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPlanning = result.data;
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

  onSelectStatistical($event) {
    this.statisticType = $event.data.code;
  }
  //#endregion

  exportResultToFile(type: 'excel' | 'docx' | 'pdf') {
    let layerObjClass = new LayerEditorModel();
    layerObjClass.code = this.selectionLayer.code;
    layerObjClass.name = this.selectionLayer.name;
    layerObjClass.subCode = this.selectionLayer.subCode
    switch(type){
      case 'excel':
        this.mapService.exportResultToExcel(this.selectionPlanning.code, [layerObjClass]).subscribe(
            (rs) => {
              Basic.exportExcel(rs, layerObjClass.code);
            },
            (error) => {
              this.toast.error(error.message);
            }
          );
        break;
      case 'docx':
        this.mapService.exportResultToDocx(this.selectionPlanning.code, [layerObjClass]).subscribe(
            (rs) => {
              const date = new Date().getTime();
              const fileName = layerObjClass.code + '_' + date + '.docx';
              saveAs(rs, fileName);
            },
            (error) => {
              this.toast.error(error.message);
            }
          );
        break;
      case 'pdf':
        this.mapService.exportResultToPDF(this.selectionPlanning.code, [layerObjClass]).subscribe(
            (rs) => {
              const date = new Date().getTime();
              const fileName = layerObjClass.code + '_' + date +'.pdf';
              saveAs(rs, fileName);
            },
            (error) => {
              this.toast.error(error.message);
            }
          );
        break;
    }
  }
}
