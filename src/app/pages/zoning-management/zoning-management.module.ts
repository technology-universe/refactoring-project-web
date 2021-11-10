import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '../../shared/shared.module';
import { ReusedModule } from '../../reused/reused.module';

import { ZoningManagementRoutingModule } from './zoning-management-routing.module';
import { MainComponent } from './main/main.component';
import { ArcgisComponent } from './arcgis/arcgis.component';
import { UpdateLayerComponent } from './arcgis/update-layer/update-layer.component';
import { SearchLayerComponent } from './arcgis/search-layer/search-layer.component';
import { ListLayerComponent } from './arcgis/list-layer/list-layer.component';
import { DynamicMenuDirective } from './shared/directives/dynamic-menu.directive';
import { ControlMenuComponent } from './arcgis/control-menu/control-menu.component';
import { ModifyDataComponent } from './arcgis/modify-data/modify-data.component';
import { AddOnWidgetComponent } from './widgets/add-on-widget/add-on-widget.component';
import { LayerListComponent } from './widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from './widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from './widgets/editor-widget/editor-widget.component';

import { SelectboxComponent } from './reused/selectbox/selectbox.component';
import { PopupEditorComponent } from './reused/popup-editor/popup-editor.component';
import { FillCoordinatesInputComponent } from './reused/popup-editor/fill-coordinates-input/fill-coordinates-input.component';
import { SelecboxSingleChoiceComponent } from './reused/popup-editor/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './reused/popup-editor/selecbox-multi-choice/selecbox-multi-choice.component';
import { PopupDataComponent } from './reused/popup-data/popup-data.component';
import { PopupExtendComponent } from './reused/popup-data/popup-extend/popup-extend.component';
import { ChangeTypeComponent } from './widgets/change-type/change-type.component';
import { StageComponent } from './stage/stage.component';
import { CreateComponent } from './stage/create/create.component';
import { IndustrialClustersComponent } from './industrial-clusters/industrial-clusters.component';
import { IndustrialClustersCreateComponent } from './industrial-clusters/industrial-clusters-create/industrial-clusters-create.component';
import { IndustrialClusterDetailComponent } from './industrial-clusters/industrial-cluster-detail/industrial-cluster-detail.component';
import { IndustrialClusterDetailCreateComponent } from './industrial-clusters/industrial-cluster-detail/industrial-cluster-detail-create/industrial-cluster-detail-create.component';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { PopupDataWardComponent } from './reused/popup-data-ward/popup-data-ward.component';
import { MarketComponent } from './market/market.component';
import { MarketCreateComponent } from './market/market-create/market-create.component';
import { MarketDetailComponent } from './market/market-detail/market-detail.component';
import { MarketDetailCreateComponent } from './market/market-detail/market-detail-create/market-detail-create.component';
import { IndustrialParkComponent } from './industrial-park/industrial-park.component';
import { IndustrialParkCreateComponent } from './industrial-park/industrial-park-create/industrial-park-create.component';
import { IndustrialParkDetailComponent } from './industrial-park/industrial-park-detail/industrial-park-detail.component';
import { IndustrialParkDetailCreateComponent } from './industrial-park/industrial-park-detail/industrial-park-detail-create/industrial-park-detail-create.component';
import { SupermarketComponent } from './supermarket/supermarket.component';
import { SupermarketCreateComponent } from './supermarket/supermarket-create/supermarket-create.component';
import { SupermarketDetailComponent } from './supermarket/supermarket-detail/supermarket-detail.component';
import { SupermarketDetailCreateComponent } from './supermarket/supermarket-detail/supermarket-detail-create/supermarket-detail-create.component';
import { MallComponent } from './mall/mall.component';
import { MallCreateComponent } from './mall/mall-create/mall-create.component';
import { MallDetailComponent } from './mall/mall-detail/mall-detail.component';
import { MallDetailCreateComponent } from './mall/mall-detail/mall-detail-create/mall-detail-create.component';
import { LpgComponent } from './lpg/lpg.component';
import { LpgCreateComponent } from './lpg/lpg-create/lpg-create.component';
import { LpgDetailComponent } from './lpg/lpg-detail/lpg-detail.component';
import { LpgDetailCreateComponent } from './lpg/lpg-detail/lpg-detail-create/lpg-detail-create.component';
import { PetrolComponent } from './petrol/petrol.component';
import { PetrolCreateComponent } from './petrol/petrol-create/petrol-create.component';
import { PetrolDetailComponent } from './petrol/petrol-detail/petrol-detail.component';
import { PetrolDetailCreateComponent } from './petrol/petrol-detail/petrol-detail-create/petrol-detail-create.component';
import { TradeSectorComponent } from './trade-sector/trade-sector.component';
import { TradeSectorCreateComponent } from './trade-sector/trade-sector-create/trade-sector-create.component';
import { TradeSectorDetailComponent } from './trade-sector/trade-sector-detail/trade-sector-detail.component';
import { TradeSectorDetailCreateComponent } from './trade-sector/trade-sector-detail/trade-sector-detail-create/trade-sector-detail-create.component';
import { SelectboxWSearchComponent } from './widgets/selectbox-w-search/selectbox-w-search.component';
import { MultiSelectModule } from 'primeng/multiselect';
import { DetailClusterComponent } from './industrial-clusters/detail/detail.component';
import { DetailClusterDetailComponent } from './industrial-clusters/industrial-cluster-detail/detail-detail/detail-detail.component';
import { DetailParkComponent } from './industrial-park/detail/detail.component';
import { DetailParkDetailComponent } from './industrial-park/industrial-park-detail/detail-detail/detail-detail.component';
import { TargetPlanningCreateComponent } from './widgets/target-planning-create/target-planning-create.component';
import { TargetPlanningComponent } from './widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from './widgets/diary-planning/diary-planning.component';
import { DiaryTargetPlanningComponent } from './widgets/diary-target-planning/diary-target-planning.component';
import { DetailMarketComponent } from './market/detail-market/detail-market.component';
import { DiaryPlanningCreateComponent } from './widgets/diary-planning-create/diary-planning-create.component';
import { DiaryTargetPlanningCreateComponent } from './widgets/diary-target-planning-create/diary-target-planning-create.component';
import { MarketDetailDetailComponent } from './market/market-detail/market-detail-detail/market-detail-detail.component';
import { DetailSupermarketComponent } from './supermarket/detail-supermarket/detail-supermarket.component';
import { SupermarketDetailDetailComponent } from './supermarket/supermarket-detail/supermarket-detail-detail/supermarket-detail-detail.component';
import { DetailTradeSectorComponent } from './trade-sector/detail-trade-sector/detail-trade-sector.component';
import { DetailMallComponent } from './mall/detail-mall/detail-mall.component';
import { MallDetailDetailComponent } from './mall/mall-detail/mall-detail-detail/mall-detail-detail.component';
import { DetailLpgComponent } from './lpg/detail-lpg/detail-lpg.component';
import { LpgDetailDetailComponent } from './lpg/lpg-detail/lpg-detail-detail/lpg-detail-detail.component';
import { DetailPetrolComponent } from './petrol/detail-petrol/detail-petrol.component';
import { PetrolDetailDetailComponent } from './petrol/petrol-detail/petrol-detail-detail/petrol-detail-detail.component';
import { LayerFormComponent } from './layer-form/layer-form.component';
import { LayerFormCreateComponent } from './layer-form/layer-form-create/layer-form-create.component';
import { LayerFormDetailComponent } from './layer-form/layer-form-detail/layer-form-detail.component';
import { LayerFormDetailCreateComponent } from './layer-form/layer-form-detail/layer-form-detail-create/layer-form-detail-create.component';
import { LayerFormDetailDetailComponent } from './layer-form/layer-form-detail/layer-form-detail-detail/layer-form-detail-detail.component';
import { DetailLayerFormComponent } from './layer-form/detail-layer-form/detail-layer-form.component';
import { ElectricityEnergyComponent } from './electricity-energy/electricity-energy.component';
import { ElectricityEnergyCreateComponent } from './electricity-energy/electricity-energy-create/electricity-energy-create.component';
import { ElectricityEnergyDetailComponent } from './electricity-energy/electricity-energy-detail/electricity-energy-detail.component';
import { ElectricityEnergyDetailCreateComponent } from './electricity-energy/electricity-energy-detail/electricity-energy-detail-create/electricity-energy-detail-create.component';
import { ElectricityEnergyDetailDetailComponent } from './electricity-energy/electricity-energy-detail/electricity-energy-detail-detail/electricity-energy-detail-detail.component';
import { DetailElectricityEnergyComponent } from './electricity-energy/detail-electricity-energy/detail-electricity-energy.component';
import { LogisticsServiceComponent } from './logistics-service/logistics-service.component';
import { LogisticsServiceCreateComponent } from './logistics-service/logistics-service-create/logistics-service-create.component';
import { LogisticsServiceDetailComponent } from './logistics-service/logistics-service-detail/logistics-service-detail.component';
import { LogisticsServiceDetailCreateComponent } from './logistics-service/logistics-service-detail/logistics-service-detail-create/logistics-service-detail-create.component';
import { LogisticsServiceDetailDetailComponent } from './logistics-service/logistics-service-detail/logistics-service-detail-detail/logistics-service-detail-detail.component';
import { DetailLogisticsServiceComponent } from './logistics-service/detail-logistics-service/detail-logistics-service.component';
import { MiningMineralComponent } from './mining-mineral/mining-mineral.component';
import { MiningMineralCreateComponent } from './mining-mineral/mining-mineral-create/mining-mineral-create.component';
import { MiningMineralDetailComponent } from './mining-mineral/mining-mineral-detail/mining-mineral-detail.component';
import { MiningMineralDetailCreateComponent } from './mining-mineral/mining-mineral-detail/mining-mineral-detail-create/mining-mineral-detail-create.component';
import { MiningMineralDetailDetailComponent } from './mining-mineral/mining-mineral-detail/mining-mineral-detail-detail/mining-mineral-detail-detail.component';
import { DetailMiningMineralComponent } from './mining-mineral/detail-mining-mineral/detail-mining-mineral.component';
import { FoodComponent } from './food/food.component';
import { FoodCreateComponent } from './food/food-create/food-create.component';
import { FoodDetailComponent } from './food/food-detail/food-detail.component';
import { FoodDetailCreateComponent } from './food/food-detail/food-detail-create/food-detail-create.component';
import { FoodDetailDetailComponent } from './food/food-detail/food-detail-detail/food-detail-detail.component';
import { DetailFoodComponent } from './food/detail-food/detail-food.component';
import { ChemistryExplosiveComponent } from './chemistry-explosive/chemistry-explosive.component';
import { ChemistryExplosiveCreateComponent } from './chemistry-explosive/chemistry-explosive-create/chemistry-explosive-create.component';
import { ChemistryExplosiveDetailComponent } from './chemistry-explosive/chemistry-explosive-detail/chemistry-explosive-detail.component';
import { ChemistryExplosiveDetailCreateComponent } from './chemistry-explosive/chemistry-explosive-detail/chemistry-explosive-detail-create/chemistry-explosive-detail-create.component';
import { ChemistryExplosiveDetailDetailComponent } from './chemistry-explosive/chemistry-explosive-detail/chemistry-explosive-detail-detail/chemistry-explosive-detail-detail.component';
import { DetailChemistryExplosiveComponent } from './chemistry-explosive/detail-chemistry-explosive/detail-chemistry-explosive.component';
import { MechMetalComponent } from './mech-metal/mech-metal.component';
import { MechMetalCreateComponent } from './mech-metal/mech-metal-create/mech-metal-create.component';
import { MechMetalDetailComponent } from './mech-metal/mech-metal-detail/mech-metal-detail.component';
import { MechMetalDetailCreateComponent } from './mech-metal/mech-metal-detail/mech-metal-detail-create/mech-metal-detail-create.component';
import { MechMetalDetailDetailComponent } from './mech-metal/mech-metal-detail/mech-metal-detail-detail/mech-metal-detail-detail.component';
import { DetailMechMetalComponent } from './mech-metal/detail-mech-metal/detail-mech-metal.component';
import { TradeSectorDetailDetailComponent } from './trade-sector/trade-sector-detail/trade-sector-detail-detail/trade-sector-detail-detail.component';

@NgModule({
  declarations: [
    MainComponent,
    ArcgisComponent,
    UpdateLayerComponent, 
    SearchLayerComponent, 
    ListLayerComponent, 
    DynamicMenuDirective, 
    ControlMenuComponent, 
    ModifyDataComponent, 
    AddOnWidgetComponent, 
    LayerListComponent, 
    SearchWidgetComponent, 
    EditorWidgetComponent,

    SelectboxComponent,
    PopupEditorComponent,
    FillCoordinatesInputComponent,
    PopupDataComponent,
    PopupExtendComponent,
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    ChangeTypeComponent,
    IndustrialClustersComponent,
    IndustrialClustersCreateComponent,
    IndustrialClusterDetailComponent,
    IndustrialClusterDetailCreateComponent,
    PopupDataWardComponent,
    MarketComponent,
    MarketCreateComponent,
    MarketDetailComponent,
    MarketDetailCreateComponent,
    IndustrialParkComponent,
    IndustrialParkCreateComponent,
    IndustrialParkDetailComponent,
    IndustrialParkDetailCreateComponent,
    SupermarketComponent,
    SupermarketCreateComponent,
    SupermarketDetailComponent,
    SupermarketDetailCreateComponent,
    MallComponent,
    MallCreateComponent,
    MallDetailComponent,
    MallDetailCreateComponent,
    LpgComponent,
    LpgCreateComponent,
    LpgDetailComponent,
    LpgDetailCreateComponent,
    PetrolComponent,
    PetrolCreateComponent,
    PetrolDetailComponent,
    PetrolDetailCreateComponent,
    TradeSectorComponent,
    TradeSectorCreateComponent,
    TradeSectorDetailComponent,
    TradeSectorDetailCreateComponent,
    SelectboxWSearchComponent,
    DetailClusterComponent,
    DetailClusterDetailComponent,
    DetailParkComponent,
    DetailParkDetailComponent,

    TargetPlanningCreateComponent,
    TargetPlanningComponent,
    DiaryPlanningComponent,
    DiaryTargetPlanningComponent,
    DetailMarketComponent,
    DiaryPlanningCreateComponent,
    DiaryTargetPlanningCreateComponent,
    MarketDetailDetailComponent,
    DetailSupermarketComponent,
    SupermarketDetailDetailComponent,
    DetailTradeSectorComponent,
    DetailMallComponent,
    MallDetailDetailComponent,
    DetailLpgComponent,
    LpgDetailDetailComponent,
    DetailPetrolComponent,
    PetrolDetailDetailComponent,
    LayerFormComponent,
    LayerFormCreateComponent,
    LayerFormDetailComponent,
    LayerFormDetailCreateComponent,
    LayerFormDetailDetailComponent,
    DetailLayerFormComponent,
    ElectricityEnergyComponent,
    ElectricityEnergyCreateComponent,
    ElectricityEnergyDetailComponent,
    ElectricityEnergyDetailCreateComponent,
    ElectricityEnergyDetailDetailComponent,
    DetailElectricityEnergyComponent,
    LogisticsServiceComponent,
    LogisticsServiceCreateComponent,
    LogisticsServiceDetailComponent,
    LogisticsServiceDetailCreateComponent,
    LogisticsServiceDetailDetailComponent,
    DetailLogisticsServiceComponent,
    MiningMineralComponent,
    MiningMineralCreateComponent,
    MiningMineralDetailComponent,
    MiningMineralDetailCreateComponent,
    MiningMineralDetailDetailComponent,
    DetailMiningMineralComponent,
    FoodComponent,
    FoodCreateComponent,
    FoodDetailComponent,
    FoodDetailCreateComponent,
    FoodDetailDetailComponent,
    DetailFoodComponent,
    ChemistryExplosiveComponent,
    ChemistryExplosiveCreateComponent,
    ChemistryExplosiveDetailComponent,
    ChemistryExplosiveDetailCreateComponent,
    ChemistryExplosiveDetailDetailComponent,
    DetailChemistryExplosiveComponent,
    MechMetalComponent,
    MechMetalCreateComponent,
    MechMetalDetailComponent,
    MechMetalDetailCreateComponent,
    MechMetalDetailDetailComponent,
    DetailMechMetalComponent,
    TradeSectorDetailDetailComponent
  ],
  imports: [
    CommonModule,
    ZoningManagementRoutingModule,
    ClipboardModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule,
    MultiSelectModule
  ],
  exports: [
    SelectboxWSearchComponent
  ]
})
export class ZoningManagementModule { }
