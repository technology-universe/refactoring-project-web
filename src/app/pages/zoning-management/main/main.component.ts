import { Component, AfterViewInit, ViewChild, ElementRef, Input, ChangeDetectorRef } from '@angular/core';
import { MapService } from '../shared/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { PopupEditorComponent } from '../reused/popup-editor/popup-editor.component';
import { PopupDataComponent } from '../reused/popup-data/popup-data.component';
import { LayerListComponent } from '../widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from '../widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from '../widgets/editor-widget/editor-widget.component';
import { Basic } from '@core/lib/basic';
import { SelectedLayers } from '../shared/models/map.model';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { AuthService } from '@core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListModel, LayerEditorModel, ClickResultModel } from '@shared/models/layerlist.model';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { ChangeTypeComponent } from '../widgets/change-type/change-type.component';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { StageModel } from '../shared/models/stage.model';
import { IndustrialClustersModel } from '../shared/models/industrial-clusters.model';
import { District } from '@core/map/constants/district.const';
import { Point } from "@arcgis/core/geometry";

import { PopupDataWardComponent } from '../reused/popup-data-ward/popup-data-ward.component';
import { IndustrialClustersComponent } from '../industrial-clusters/industrial-clusters.component';
import { IndustrialParkComponent } from '../industrial-park/industrial-park.component';
import { MarketComponent } from '../market/market.component';
import { MallComponent } from '../mall/mall.component';
import { SupermarketComponent } from '../supermarket/supermarket.component';
import { PetrolComponent } from '../petrol/petrol.component';
import { LpgComponent } from '../lpg/lpg.component';
import { TradeSectorComponent } from '../trade-sector/trade-sector.component';
import { LayerFormComponent } from '../layer-form/layer-form.component';
import { ElectricityEnergyComponent } from '../electricity-energy/electricity-energy.component';
import { LogisticsServiceComponent } from '../logistics-service/logistics-service.component';
import { FoodComponent } from '../food/food.component';
import { MiningMineralComponent } from '../mining-mineral/mining-mineral.component';
import { ChemistryExplosiveComponent } from '../chemistry-explosive/chemistry-explosive.component';
import { MechMetalComponent } from '../mech-metal/mech-metal.component';

import { IndustrialClustersService } from '@app/pages/zoning-management/shared/services/industrial-clusters.service';
import { MarketDetailService } from '../shared/services/market-detail.service';
import { IndustrialParkDetailService } from '../shared/services/industrial-park-detail.service';
import { SupermarketDetailService } from '../shared/services/supermarket-detail.service';
import { MallDetailService } from '../shared/services/mall-detail.service';
import { LpgDetailService } from '../shared/services/lpg-detail.service';
import { PetrolDetailService } from '../shared/services/petrol-detail.service';
import { ElecEnergyDetailService } from '../shared/services/elec-energy-detail.service';
import { IndustrialClustersDetailService } from '../shared/services/industrial-clusters-detail.service';
import { LogisticDetailService } from '../shared/services/logistic-detail.service';
import { FoodDetailService } from '../shared/services/food-detail.service';
import { MiningMineralDetailService } from '../shared/services/mining-mineral-detail.service';
import { ChemistryExplosiveDetailService } from '../shared/services/chemistry-explosive-detail.service';
import { MechMetalDetailService } from '../shared/services/mech-metal-detail.service';
import { TradeSectorDetailService } from '../shared/services/trade-sector-detail.service';
import { LayerFormService } from '@app/pages/zoning-management/shared/services/layer-form.service'

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements AfterViewInit {
  /***************************************
   **Component hiển thị bản đồ quy hoạch**
   ***************************************/
  //#region variable golbal
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;
  @ViewChild(PopupDataComponent) _popup;
  @ViewChild(LayerListComponent) _layerlist;
  @ViewChild(SearchWidgetComponent) _searchWidget;
  @ViewChild(EditorWidgetComponent) _editorWidget;
  @ViewChild(PopupEditorComponent) _popupEditor;
  @ViewChild(ChangeTypeComponent) _changeType;
  @ViewChild(IndustrialClustersComponent) _industrialCluster;
  @ViewChild(IndustrialParkComponent) _industrialPark;
  @ViewChild(PopupDataWardComponent) _popupDataWard;
  @ViewChild(MarketComponent) _market;
  @ViewChild(SupermarketComponent) _supermarket;
  @ViewChild(MallComponent) _mall;
  @ViewChild(PetrolComponent) _petrol;
  @ViewChild(LpgComponent) _lpg;
  @ViewChild(TradeSectorComponent) _tradeSector;
  @ViewChild(LayerFormComponent) _layerForm;
  @ViewChild(ElectricityEnergyComponent) _electricityEnergy;
  @ViewChild(LogisticsServiceComponent) _logisticsService;
  @ViewChild(FoodComponent) _food;
  @ViewChild(MiningMineralComponent) _miningMineral;
  @ViewChild(ChemistryExplosiveComponent) _chemistryExplosive;
  @ViewChild(MechMetalComponent) _mechMetal;

  @Input() data: any;
  // map
  _map: any;
  _view: any;
  _layerId: string;
  _data: any = [];
  _layerUrl: string = "";
  _crs_BDG: any;
  _districtBasemapImage: any;
  _wardBasemapImage: any;
  _nextBasemap: string = "streets";
  _wardFeatureLayer: any;
  isShowLayerList: boolean = false;
  isShowSearchWidget: boolean = false;
  isShowEditorWidget: boolean = false;
  isShowChangeType: boolean = false;
  isShowIndustrialCluster: boolean = false;
  isShowIndustrialPark: boolean = false;
  isShowMarket: boolean = false;
  isShowSuperMarket: boolean = false;
  isShowMall: boolean = false;
  isShowLpg: boolean = false;
  isShowPetrol: boolean = false;
  isShowTradeSector: boolean = false;
  isShowLayerForm: boolean = false;
  isShowElectricityEnergy: boolean = false;
  isShowLogistic: boolean = false;
  isShowFood: boolean = false;
  isShowMiningMineral: boolean = false;
  isShowChemistryExplosive: boolean = false;
  isShowMechMetal: boolean = false;
  showBtnLayerList: boolean = true;
  selectedFeatureLayer: SelectedLayers[] = [];
  selectedLayersObjClass: LayerEditorModel[] = [];
  selectedLayerToEditor: LayerListModel;
  selectedFeatureLayerToEditor: FeatureLayer;
  addingFeatureData: any;
  addingFeatureDistWard: any;
  addingFeatureDistWardCoord: any;
  inputShapeEditor: ShapeModel;
  selectedLayerToSearchSpatial: LayerListModel;
  selectedFeatureLayerToSearchSpatial: FeatureLayer;
  searchSpatialResultData: any;
  // Click Event map
  _objectId: number;
  clickLayer: SelectedLayers;
  clickAttributes: any;
  clickObjClass: LayerEditorModel;
  // stage
  selectboxTitle: string = "zoning-management-selectbox_stage";
  stageCodeValue: string = "";
  selectedStage: StageModel;
  listStage: StageModel[] = [];
  // industrial Cluster
  listIndustrialCluster: IndustrialClustersModel[] = [];
  listIndustrialClusterData: IndustrialClustersModel[] = [];
  // industrial park
  listIndustrialPark: IndustrialClustersModel[] = [];
  listIndustrialParkData: IndustrialClustersModel[] = [];
  //chose ward
  isHiddenPopup: boolean = false;
  // popup editor
  selectedLayerToUpdate: LayerEditorModel;
  mapImageLayers: any;
  listLayers: LayerListModel[] = [];
  //listFeatureLayers: ListFeatureLayersModal[] = [];

  //#endregion

  constructor(readonly mapService: MapService, public layerListService: LayerListService, public pubSubService: PubSubService,
    private toast: ToastrService, private translate: TranslateService, private cdRef: ChangeDetectorRef,
    private stageService: StageService, private industrialClustersService: IndustrialClustersService,
    private industrialClustersDetailService: IndustrialClustersDetailService,
    private authService: AuthService,
    private marketDetailService: MarketDetailService, private industrialParkDetailService: IndustrialParkDetailService,
    private supermarketDetailService: SupermarketDetailService, private mallDetailService: MallDetailService,
    private lpgDetailService: LpgDetailService, private petrolDetailService: PetrolDetailService,
    private elecEnergyDetailService: ElecEnergyDetailService, private logisticDetailService: LogisticDetailService,
    private foodDetailService: FoodDetailService, private miningMineralDetailService: MiningMineralDetailService,
    private chemistryExplosiveDetailService: ChemistryExplosiveDetailService, private mechMetalDetailService: MechMetalDetailService,
    private tradeSectorDetailService: TradeSectorDetailService, private layerFormService: LayerFormService
  ) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG();
  }

  //#region init form
  ngOnInit(): void {
    this.loadDataStage();
    this.layerFormService.childEventListner().subscribe(data => {
      if (data.isCall) {
        this.choseLocation(data.layerCode);
      }
    });
  }

  ngAfterViewInit(): void {
    this.initMap();
    // this.addAllLayersToMap();
    // this.cdRef.detectChanges();
    this.mapService.onClick((e) => {
      // console.log({ click_e: e });
      if (e.geometry && e.attributes && e.attributes.name !== "draggablePoint") {
        let layer: FeatureLayer = e.layer;
        this.clickLayer = this.selectedFeatureLayer.filter(x => x.layer == layer)[0];
        this._objectId = e.attributes.OBJECTID;
        this.clickAttributes = e.attributes;
        if (this.clickLayer) {
          this.clickObjClass = this.selectedLayersObjClass.filter(x => x.code == this.clickLayer.code)[0];
        }
        // console.log({clickObjClass: this.clickObjClass});
        this.getClickData(e.attributes);
        const shape = new ShapeModel();
        shape.type = e.geometry.type;
        if (e.geometry.type == 'polygon') {
          shape.coordinates = e.geometry.rings[0];
        } else if (e.geometry.type == 'point') {
          shape.coordinates = [];
          shape.coordinates[0] = e.geometry.longitude;
          shape.coordinates[1] = e.geometry.latitude;
        }
        this.inputShapeEditor = shape;
        this._popupEditor.inputShape = this.inputShapeEditor;
      } else {
        this._popup.close();
      }
    });

    // this._view.on("click", function (event) {
    //   console.log({ mapview: this.mapService.mapView });
    //   var screenPoint = event.screenPoint;
    //   this._view.hitTest(screenPoint).then((response) => {
    //     console.log(response);
    //     if (!this.mapService._drawTool) {
    //       //highlight feature
    //       var firstLayer = response.results[0];
    //       var geometry = firstLayer.graphic.geometry;
    //       var attributes = firstLayer.graphic.attributes;
    //       this.highlightFeature(geometry, attributes);

    //       //callback result
    //       var _graphic = response.results[0].graphic;
    //       const e: any = _graphic;
    //       if (e.geometry) {
    //         let layer: FeatureLayer = e.layer;
    //         this.clickLayer = this.selectedFeatureLayer.filter(x => x.layer == layer)[0];
    //         this._objectId = e.attributes.OBJECTID;
    //         this.clickAttributes = e.attributes;
    //         if (this.clickLayer) {
    //           this.clickObjClass = this.selectedLayersObjClass.filter(x => x.code == this.clickLayer.code)[0];
    //         }

    //         this.getClickData(e.attributes);
    //         const shape = new ShapeModel();
    //         shape.type = e.geometry.type;
    //         if (e.geometry.type == 'polygon') {
    //           shape.coordinates = e.geometry.rings[0];
    //         } else if (e.geometry.type == 'point') {
    //           shape.coordinates = [];
    //           shape.coordinates[0] = e.geometry.longitude;
    //           shape.coordinates[1] = e.geometry.latitude;
    //         }
    //         this.inputShapeEditor = shape;
    //         this._popupEditor.inputShape = this.inputShapeEditor;
    //       } else {
    //         this._popup.close();
    //       }
    //     }
    //   });
    // }.bind(this));



    // this.loadDataStage();
    this.openLayerlist();
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }
  //#endregion init form

  //#region Main Func
  initMap() {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false,
      showBasemapToggle: false
    });
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
    this._wardBasemapImage = this.mapService.initWardBasemapImage();
    this._districtBasemapImage = this.mapService.initDistrictBasemapImage();
    this._wardFeatureLayer = this.mapService.initWardFeatureLayer();
  }

  // addAllLayersToMap(){
  //   try {
  //     this.layerListService.getList("").subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.listLayers = result.data as LayerListModel[];
  //         for (let item of this.listLayers){
  //           if (item.layerUrl && item.layerUrl != "https://113.161.160.168:6444/arcgis/rest/services") {
  //             let layer = this.mapService.initFeatureLayer(item.layerUrl);    
  //             layer.visible = false;
  //             this.listFeatureLayers.push({
  //               data: item,
  //               layer: layer
  //             });
  //             this.listMapServerId.push(this.returnMapServerId(item.layerUrl));
  //           }
  //         }
  //         this.mapImageLayers = this.mapService.initAllImageLayers(this.listMapServerId);
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }

  getClickData(e) {
    try {
      this.mapService.clearDraw();
      if (this._objectId) {
        this.mapService.getDataOnMapClick(this._objectId, [this.clickObjClass]).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ClickResultModel;
            if (data.data) {
              for (let layer of this._layerlist.getAllLayers()) {
                if (layer.code === data.objClass.code) {
                  this.selectedLayerToEditor = layer;
                }
              }
              this._popup.open(data.objClass.name, data.data, data.objClass.code, data.objClass.subCode);
            }
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        });
      }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  closeOtherWidgets(openWidget: string) {
    switch (openWidget) {
      case "layerlist":
        this._searchWidget.close();
        this._editorWidget.close();
        break;
      case "search-widget":
        this._layerlist.close();
        this._editorWidget.close();
        break;
      case "editor-widget":
        this._layerlist.close();
        this._searchWidget.close();
        break;
      case "changetype":
        this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        break;
      case "industrial-cluster":
        // this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "industrial-park":
        // this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "market":
        // this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "supermarket":
        // this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "mall":
        // this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "lpg":
        // this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "petrol":
        // this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "tradesector":
        // this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "layerform":
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "electricityenergy":
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "logistic":
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "food":
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "mining-mineral":
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "chemistry-explosive":
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      case "mech-metal":
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupEditor.close();
        this._popup.close();
        break;
      default:
        break;
    }
  }

  refreshFeatureLayer(code: string, subCode: string) {
    let featureLayer;
    for (let fl of this.selectedFeatureLayer) {
      if (!subCode && fl.code === code) featureLayer = fl.layer;
      if (subCode && fl.code === code && fl.subCode === subCode) featureLayer = fl.layer;
    }
    if (featureLayer) featureLayer.refresh();
  }
  //#endregion

  //#region Toggle Basemap
  toogleBasemap(type) {
    this._nextBasemap = type;
    if (this._nextBasemap === 'streets') this._map.basemap = 'topo-vector';
    else this._map.basemap = 'satellite';
  }
  //#endregion

  //#region Layerlist
  openLayerlist() {
    if (!this.isShowLayerList) {
      this._layerlist.open();
      this.isShowLayerList = !this.isShowLayerList;
      this.closeOtherWidgets("layerlist");
    }
    else this._layerlist.close();
  }

  closeLayerlist() {
    this.isShowLayerList = false;
  }

  toggleLayer($event, expression?) {
    if ($event.data[0].hasShape === 0) {
      // this.openTradeSector();
    } else {
      let type = $event.type;
      let isVisible = $event.checked;
      if (type == "single") {
        let data = $event.data[0];
        if (isVisible) {
          this.setVisibleLayer(data, expression);
        } else {
          this.removeVisibleLayer(data)
        }
      } else if (type == "all") {
        this.removeAllVisibleLayer();
        let data = $event.data;
        // if (isVisible) {
        //   for (let item of data) {
        //     if (item.hasShape === 0) this.openTradeSector();
        //     else this.setVisibleLayer(item);
        //   }
        // }

        if (isVisible) {
          data.forEach(layer => {
            this.setVisibleLayer(layer);
          });
        } else {
          data.forEach(layer => {
            this.removeVisibleLayer(layer);
          });
        }
      }
    }
  }

  setVisibleLayer(data: LayerListModel, expression?) {
    let layer = this.mapService.initFeatureLayer(data.layerUrl, expression);
    if (!this.checkLayerVisible(data)) {
      this._map.add(layer);
      this.selectedFeatureLayer.push({
        layer: layer,
        id: data.id,
        code: data.code,
        subCode: data.subCode
      })
      this.selectedLayersObjClass.push({
        code: data.code,
        subCode: data.subCode,
        name: data.name
      });
    }
  }

  removeVisibleLayer(data) {
    let layer;
    for (let item of this.selectedFeatureLayer) {
      if (item.id === data.id) layer = item.layer;
    }
    if (layer) this._map.remove(layer);
    this.selectedFeatureLayer = Basic.removeObj(this.selectedFeatureLayer, data);
    this.selectedLayersObjClass = this.removeObj(this.selectedLayersObjClass, data)
  }

  removeAllVisibleLayer() {
    for (let item of this.selectedFeatureLayer) {
      this._map.remove(item.layer);
    }
    this.selectedFeatureLayer = [];
    this.selectedLayersObjClass = [];
  }

  checkLayerVisible(data) {
    let isVisible = false;
    for (let item of this.selectedFeatureLayer) {
      if (item.id === data.id) isVisible = true;
    }
    return isVisible;
  }

  removeObj(array: LayerEditorModel[], obj: LayerListModel) {
    if (obj.subCode) {
      return array.filter(item => (item.code != obj.code && item.subCode != obj.subCode));
    } else {
      return array.filter(item => item.code != obj.code);
    }
  }

  returnFeatureLayer(layerId: string) {
    for (let item of this.selectedFeatureLayer) {
      if (item.id === layerId) return item.layer;
    }
  }
  //#endregion

  //#region Search Widget
  openSearchWidget() {
    if (!this.isShowSearchWidget) {
      // if (this._layerlist.getSelectedLayers().length > 0) {
      //   this._layerlist.toggleAllLayer(this._layerlist.listLayers, false);
      // }
      this._searchWidget.open();
      this.isShowSearchWidget = !this.isShowSearchWidget;
      this.closeOtherWidgets("search-widget");
    }
    else this._searchWidget.close();
  }

  closeSearchWidget() {
    this.isShowSearchWidget = false;
  }

  querySpatial($event) {
    let geometry = $event.geometry;
    this.selectedLayerToSearchSpatial = $event.layerData;
    this.selectedFeatureLayerToSearchSpatial = this.returnFeatureLayer(this.selectedLayerToSearchSpatial.id);
    this.mapService.spatialQueryFeaturelayer(this.selectedFeatureLayerToSearchSpatial, geometry, this.selectedLayerToSearchSpatial.shapeType, (rs) => {
      //return data after call api get search spatial data
      this._searchWidget.onSpatialQueryResults(rs);
    })
  }

  zoomToFeature($event) {
    // console.log($event)
    if ($event.data.shape) {
      this.clickObjClass = $event.layer;
      let shape = $event.data.shape.value as ShapeModel;
      this._objectId = $event.data.objectId.value;

      this.getClickData({ Id: $event.data.id.value });
      if (shape.type === "Point") {
        this.mapService.zoomToPoint(shape, 17);
        var point = new Point({
          latitude: shape.coordinates[1],
          longitude: shape.coordinates[0],
          spatialReference: this.mapService.spatialReferenceVn2000BDG()
        });
        this.mapService.highlightFeature(point, null);
      } else if (shape.type === "Polygon") {
        this.mapService.zoomToPolygon(shape, 15);
      }
    } else {
      this.toast.warning(this.translate.instant("search-widget-coordinates_not_sharing"));
    }

  }
  //#endregion

  //#region Editor Widget
  openEditorWidget() {
    if (!this.isShowEditorWidget) {
      if (this._layerlist.getSelectedLayers().length > 0) {
        this._layerlist.toggleAllLayer(this._layerlist.listLayers, false);
      }
      this._editorWidget.open();
      this.isShowEditorWidget = !this.isShowEditorWidget;
      this.closeOtherWidgets("editor-widget");
    }
    else this._editorWidget.close();
  }

  onSelectLayerEditor($event) {
    this.selectedLayerToEditor = $event;
    this._popupEditor.close();
    // this.toggleLayer({
    //   type: "single",
    //   checked: true,
    //   data: [this.selectedLayerToEditor]
    // });
    this.selectedFeatureLayerToEditor = this.returnFeatureLayer(this.selectedLayerToEditor.id);
    let shapeType = this.selectedLayerToEditor.shapeType;
    if (shapeType == "Point") {
      this.mapService.drawPoint((coord, geometry) => {
        this.addingFeatureData = coord;
        this.mapService.spatialQueryGetWardDistrict(geometry, (e) => {
          this.addingFeatureDistWard = e;
          let result = {
            distWard: this.addingFeatureDistWard,
            coord: this.addingFeatureData
          }
          this._editorWidget.onAddingFeature(result);
        });
      });
    }
    if (shapeType == "Polygon") {
      this.mapService.drawPolygon("click", (coord, geometry) => {
        this.addingFeatureData = [coord];
        this.addingFeatureDistWard = {
          district: {
            name: "",
            code: "",
            type: ""
          },
          ward: {
            name: "",
            code: ""
          }
        }
        let result = {
          distWard: this.addingFeatureDistWard,
          coord: this.addingFeatureData
        }
        this._editorWidget.onAddingFeature(this.addingFeatureData);
      })
    }
  }

  onActionEditor($event) {
    if ($event.type == "submit") {
      this.openPopupCreate(this.selectedLayerToEditor);
    }
    if ($event.type == "refresh") {
      this.mapService.resetDraw();
      this.onSelectLayerEditor(this.selectedLayerToEditor);
    }
    if ($event.type == "cancel") {
      this.mapService.resetDraw();
    }
  }

  closeEditorWidget() {
    this.isShowEditorWidget = false;
    this._popupEditor.close();
    // this.mapService.resetDraw();
  }

  dataProcessingForActionObj(data) {
    let obj = {}
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any
      if (_value.type == "ObjType" && _value.componentUi == "Combobox(SingleChoice)") {
        if (_value.value) {
          obj[key] = {
            code: _value.value
          }
        } else {
          obj[key] = null
        }
      } else if (_value.type == "ArrayObjType" && _value.componentUi == "Combobox(MultiChoice)") {
        if (_value.value) {
          let stringArr = _value.value as string[];
          let arr = [];
          for (let i of stringArr) {
            arr.push({
              code: i
            })
          }
          obj[key] = arr;
        } else {
          obj[key] = null
        }
      } else {
        obj[key] = _value.value;
      }
      //edit coordinates/district/ward
      if (key === "district" || key === "shape") {
        obj["district"] = {
          code: _value.code
        };
      }
      if (key === "ward") {
        obj["ward"] = {
          code: _value.code
        };
      }
      if (key === "shape") {
        obj["shape"] = _value;
      }
      // set value "" change value null
      // if (obj[key] === '') {
      //   obj[key] = null;
      // }
      // set toString when number
      if (Number(obj[key]) || Number(obj[key]) === 0) {
        if (obj[key] != null)
          obj[key] = obj[key].toString();
      }

      if (_value.value instanceof Array) {
        obj[key] = undefined;
      }
    }
    return obj;
  }

  publishAddingSuccess() {
    // reload layer
    //this.mapImageLayers.refresh();
    // remove draw obj
    this._popupEditor.close();
    this.mapService.resetDraw();
    //publish to editor widget
    this._editorWidget.onAddingSuccess();
  }

  //#endregion

  //#region popup create/editor
  openPopupCreateFeature(layer: LayerListModel) {
    let layerEditor = {
      name: layer.name,
      code: layer.code,
      subCode: layer.subCode
    } as LayerEditorModel;
    this._popupEditor.open(layerEditor);
  }

  onSubmitPopupCreate($event) {
    this.addFeature($event);
  }

  onSavePopupUpdate($event) {
    this.updateFeature(this.selectedLayerToUpdate.code, this.selectedLayerToUpdate.subCode, $event.id, $event.data)
  }

  openPopupCreate(layer: LayerListModel) {
    let layerEditor = {
      name: layer.name,
      code: layer.code,
      subCode: layer.subCode
    } as LayerEditorModel;
    this._popupEditor.open(layerEditor);
  }

  closePopupEditor($event) {

  }

  addFeature(data: object) {
    let obj = this.dataProcessingForActionObj(data) as any;
    //create shape
    obj['shape'] = {
      type: this.selectedLayerToEditor.shapeType,
      coordinates: this.addingFeatureData
    }
    //create dist/ward
    if (this.selectedLayerToEditor.shapeType === "Point") {
      obj['district'] = {
        code: this.addingFeatureDistWard.district.code,
      }
      obj['ward'] = {
        code: this.addingFeatureDistWard.ward.code,
      }
    }
    try {
      // console.log({ objAdd: obj });
      this.mapService.addFeatureToLayer(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode, obj).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.refreshFeatureLayer(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode);
          this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayerToEditor.name);
          // publish add success to Editor Widget
          this.publishAddingSuccess();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(this.translate.instant("global_system_error"));
      })
    } catch (error) {
      this.toast.error(this.translate.instant("global_system_error"));
    }
  }

  updateFeature(layerCode: string, layerSubCode: string, featureId: string, data: object) {
    let obj = this.dataProcessingForActionObj(data) as any;
    console.log({ objUpdate: obj });
    try {
      this.mapService.updateFeatureToLayer(layerCode, layerSubCode, featureId, obj).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.mapService.removeDragGraphic();
          this._popupEditor.close();
          this.toast.success(this.translate.instant("editor-widget-update_success") + this.selectedLayerToUpdate.name);
          this.refreshFeatureLayer(layerCode, layerSubCode);
          //refresh popup and load layer
          if (obj.shape) {
            //this._view.center.x = this._view.center.x + 1000;
            //this._view.goTo(this._view.center);
            this.getClickData({ Id: featureId });
          } else {
            // this.mapImageLayers.refresh();
            this.getClickData({ Id: featureId });
            this._popupEditor.closeAndRemoveGraphic();
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(this.translate.instant("global_system_error"));
      })
    } catch (error) {
      this.toast.error(this.translate.instant("global_system_error"));
    }
  }

  deleteFeature($event) {
    const featureLayer = this.clickLayer.layer;
    const query = featureLayer.createQuery();
    query.objectIds = [this._objectId];
    featureLayer.queryFeatures(query)
      .then((response) => {
        let feature = response.features[0];
        const deleteData = { deleteFeatures: [feature] };
        this.clickLayer.layer.applyEdits(deleteData).then((result) => {
          this.toast.success(this.translate.instant("delete-success"));
        }).catch((error) => {
          this.toast.error(error.statusText);
        });

      });
  }
  //#endregion popup create/editor

  //#region Popup Data
  closePopupData() {
    this.mapService.removeHighlightFeature();
  }

  openPopupUpdateFeature($event) {
    this.selectedLayerToUpdate = $event.layer as LayerEditorModel;
    let data = $event.data;
    this._popupEditor.open(this.selectedLayerToUpdate, data);
    this._popupEditor.inputShape = this.inputShapeEditor;
    this._popup.close();
  }
  //#endregion

  guid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0,
        v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  //#region change type
  openZoningForm() {
    // this._layerlist.listLayers = this._layerlist.getSelectedLayers().filter((element, index, array) => array.indexOf(element) !== index);
    //this._layerlist.getSelectedLayers().filter((item, index) => this._layerlist.getSelectedLayers().indexOf(item) !== index);
    if (this._layerlist.getSelectedLayers().length === 1) {
      this.openLayerForm(this.selectedFeatureLayer[0].code);
      // switch (this.selectedFeatureLayer[0].code) {
      //   case "ITPIndustrialClusterDetail":
      //     this.openIndustrialCluster();
      //     this.closeOtherWidgets("industrial-cluster");
      //     break;
      //   case "ITPIndustrialParkDetail":
      //     this.openIndustrialPark();
      //     this.closeOtherWidgets("industrial-park");
      //     break;
      //   case "ITPMarketDetail":
      //     this.openMarket();
      //     this.closeOtherWidgets("market");
      //     break;
      //   case "ITPSuperMarketDetail":
      //     this.openSuperMarket();
      //     this.closeOtherWidgets("supermarket");
      //     break;
      //   case "ITPMallDetail":
      //     this.openMall();
      //     this.closeOtherWidgets("mall");
      //     break;
      //   case "ITPPetrolDetail":
      //     this.openPetrol();
      //     this.closeOtherWidgets("petrol");
      //     break;
      //   case "ITPBusinessLPGDetail":
      //     this.openLpg();
      //     this.closeOtherWidgets("lpg");
      //     break;
      //   case "ITPTradeSectorDetail":
      //     this.openTradeSector();
      //     this.closeOtherWidgets("tradesector");
      //     break;
      //   case "ITPElectricityEnergyDetail":
      //     this.openElectricityEnergy();
      //     this.closeOtherWidgets("electricityenergy");
      //     break;
      //   case "ITPLogisticDetail":
      //     this.openLogistic();
      //     this.closeOtherWidgets("tradesector");
      //     break;
      //   case "ITPFoodDetail":
      //     this.closeOtherWidgets("food");
      //     break;
      //   case "ITPMiningMineralDetail":
      //     this.openMiningMineral();
      //     this.closeOtherWidgets("mining-mineral");
      //     break;
      //   case "ITPChemistryExplosiveDetail":
      //     this.openChemistryExplosive();
      //     this.closeOtherWidgets("chemistry-explosive");
      //     break;
      //   case "ITPMechMetalDetail":
      //     this.openMechMetal();
      //     this.closeOtherWidgets("mech-metal");
      //     break;
      //   default:
      //     break;
      // }
    } else if (this._layerlist.getSelectedLayers().length === 0) {
      this.toast.warning(this.translate.instant("zoning-management-chose-no-layer"));
    } else {
      this.toast.warning(this.translate.instant("zoning-management-chose-many-layer"));
    }

    this._editorWidget.cancelContinueAdding();
  }

  closeZonningForm() {
    this.isShowChangeType = false;
  }
  //#endregion

  //#region popup data ward
  choseLocation($event) {
    // this._popupDataWard.open($event.widget);
    this._popupDataWard.open($event);
    this._layerlist.close();
    this.showBtnLayerList = false;
  }

  closePopupWard() {
    this.mapService.resetDraw();
    // this._industrialCluster.unHide();
  }
  onSelectLocation() {
    this.mapService.drawPoint((coord, geometry) => {
      this.addingFeatureDistWardCoord = coord;
      this.mapService.spatialQueryGetWardDistrict(geometry, (e) => {
        this.addingFeatureDistWard = e;
        this._popupDataWard.onAddingFeature(this.addingFeatureDistWardCoord, this.addingFeatureDistWard);
      });
    });
  }

  onActionDataWard($event) {
    this.showBtnLayerList = true;
    if ($event.type === "submit") {
      // this.removeAllVisibleLayer();
      this.mapService.resetDraw();
      this._popupDataWard.close();
      // let data: any = { 
      //   districtWardCoord: [],
      //   distWard: {},
      //   districtCode: '',
      //   wardCode: '',
      //   isCall: false
      // };
      // data.isCall = true;
      // if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //   data.districtCode = $event.districtCode;
      //   data.wardCode = $event.wardCode;
      // } else {
      //   data.districtWardCoord = this.addingFeatureDistWardCoord;
      //   data.districtCode = this.addingFeatureDistWard.district.code;
      //   data.wardCode = this.addingFeatureDistWard.ward.code;
      //   data.distWard = this.addingFeatureDistWard;
      // }
      this.layerFormService.emitParentEvent({
        districtCode: (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) ? $event.districtCode : this.addingFeatureDistWard.district.code,
        wardCode: (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) ? $event.wardCode : this.addingFeatureDistWard.ward.code,
        districtWardCoord: this.addingFeatureDistWardCoord,
        distWard: this.addingFeatureDistWard,
        isCall: true
      });
      // switch ($event.widget) {
      //   case "industrial-cluster":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.industrialClustersDetailService.districtCode = $event.districtCode;
      //       this.industrialClustersDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.industrialClustersDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.industrialClustersDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.industrialClustersDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.industrialClustersDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._industrialCluster.unHide();
      //     break;
      //   case "industrial-park":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.industrialParkDetailService.districtCode = $event.districtCode;
      //       this.industrialParkDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.industrialParkDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.industrialParkDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.industrialParkDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.industrialParkDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._industrialPark.unHide();
      //     break;
      //   case "market":
      //     // if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //     //   this.mapService.districtWard.district.Code = $event.districtCode;
      //     //   this.mapService.districtWard.ward.Code = $event.wardCode;
      //     // } else {
      //     //   this.mapService.districtWard.shape.coordinates = this.addingFeatureDistWardCoord;
      //     //   this.mapService.districtWard.district.code = this.addingFeatureDistWard.district.code;
      //     //   this.mapService.districtWard.ward.code = this.addingFeatureDistWard.ward.code;
      //     // }
      //     // this.marketDetailService.onSelectDistrictWard(this.mapService.districtWard);
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.marketDetailService.districtCode = $event.districtCode;
      //       this.marketDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.marketDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.marketDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.marketDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.marketDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._market.unHide();
      //     break;
      //   case "supermarket":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.supermarketDetailService.districtCode = $event.districtCode;
      //       this.supermarketDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.supermarketDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.supermarketDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.supermarketDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.supermarketDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._supermarket.unHide();
      //     break;
      //   case "mall":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.mallDetailService.districtCode = $event.districtCode;
      //       this.mallDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.mallDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.mallDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.mallDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.mallDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._mall.unHide();
      //     break;
      //   case "lpg":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.lpgDetailService.districtCode = $event.districtCode;
      //       this.lpgDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.lpgDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.lpgDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.lpgDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.lpgDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._lpg.unHide();
      //     break;
      //   case "petrol":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.petrolDetailService.districtCode = $event.districtCode;
      //       this.petrolDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.petrolDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.petrolDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.petrolDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.petrolDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._petrol.unHide();
      //     break;
      //   case "electricity-energy":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.elecEnergyDetailService.districtCode = $event.districtCode;
      //       this.elecEnergyDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.elecEnergyDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.elecEnergyDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.elecEnergyDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.elecEnergyDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._electricityEnergy.unHide();
      //     break;
      //   case "logistics-serivice":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.logisticDetailService.districtCode = $event.districtCode;
      //       this.logisticDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.logisticDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.logisticDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.logisticDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.logisticDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._logisticsService.unHide();
      //     break;
      //   case "food":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.foodDetailService.districtCode = $event.districtCode;
      //       this.foodDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.foodDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.foodDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.foodDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.foodDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._food.unHide();
      //     break;
      //   case "mining-mineral":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.miningMineralDetailService.districtCode = $event.districtCode;
      //       this.miningMineralDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.miningMineralDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.miningMineralDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.miningMineralDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.miningMineralDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._miningMineral.unHide();
      //     break;
      //   case "chemistry-explosive":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.chemistryExplosiveDetailService.districtCode = $event.districtCode;
      //       this.chemistryExplosiveDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.chemistryExplosiveDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.chemistryExplosiveDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.chemistryExplosiveDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.chemistryExplosiveDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._chemistryExplosive.unHide();
      //     break;
      //   case "mech-metal":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.mechMetalDetailService.districtCode = $event.districtCode;
      //       this.mechMetalDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.mechMetalDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.mechMetalDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.mechMetalDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.mechMetalDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._mechMetal.unHide();
      //     break;
      //   case "trade-sector":
      //     if (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) {
      //       this.tradeSectorDetailService.districtCode = $event.districtCode;
      //       this.tradeSectorDetailService.wardCode = $event.wardCode;
      //     } else {
      //       this.tradeSectorDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
      //       this.tradeSectorDetailService.districtCode = this.addingFeatureDistWard.district.code;
      //       this.tradeSectorDetailService.wardCode = this.addingFeatureDistWard.ward.code;
      //       this.tradeSectorDetailService.distWard = this.addingFeatureDistWard;
      //     }
      //     this._tradeSector.unHide();
      //     break;
      //   default:
      //     break;
      // }
    } else if ($event.type === "changeWard") {
      let query = this._wardFeatureLayer.createQuery();
      query.returnGeometry = true;
      query.outFields = ["*"];
      query.where = "Code = " + $event.ward;
      this._wardFeatureLayer.queryFeatures(query).then(function (response) {
        if (response.features.length > 0) {
          let returnData = response.features[0].attributes;
          const shape = new ShapeModel();
          shape.type = response.features[0].geometry.type;
          if (response.features[0].geometry.type == 'polygon') {
            shape.coordinates = response.features[0].geometry.rings[0];
          } else if (response.features[0].geometry.type == 'point') {
            shape.coordinates = [];
            shape.coordinates[0] = response.features[0].geometry.longitude;
            shape.coordinates[1] = response.features[0].geometry.latitude;
          }
          this.mapService.zoomToPolygon(shape, 13);
          this.mapService.highlightFeature(response.features[0].geometry);
          let district;
          for (let dis of District) {
            if (dis.code === returnData.DistrictCode) district = dis;
          }
          let cbResult = {
            district: district,
            ward: {
              name: returnData.Name,
              code: returnData.Code
            }
          }

        } else {
          let cbResult = {
            district: {
              name: "",
              code: "",
              type: ""
            },
            ward: {
              name: "",
              code: ""
            }
          }
        }
      }.bind(this));
    } else if ($event.type === "changeDistrict") {
      let query = this._wardFeatureLayer.createQuery();
      query.returnGeometry = true;
      query.outFields = ["*"];
      query.where = "DistrictCode = " + $event.district;
      this._wardFeatureLayer.queryFeatures(query).then(function (response) {
        if (response.features.length > 0) {
          const shape = new ShapeModel();
          shape.type = response.features[0].geometry.type;
          if (response.features[0].geometry.type == 'polygon') {
            shape.coordinates = response.features[0].geometry.rings[0];
          } else if (response.features[0].geometry.type == 'point') {
            shape.coordinates = [];
            shape.coordinates[0] = response.features[0].geometry.longitude;
            shape.coordinates[1] = response.features[0].geometry.latitude;
          }
          this.mapService.zoomToPolygon(shape, 11);
        }
      }.bind(this));
    }

  }
  //#endregion

  //#region stage
  loadDataStage() {
    try {
      this.stageService.getList('', '', '').subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listStage = result.data;
          const allStage = new StageModel();
          allStage.code = "";
          allStage.name = this.translate.instant("zoning-management-selectbox_stage");
          this.listStage.unshift(allStage);
          this.selectedStage = allStage;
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

  onSelectStage($event) {
    this.selectedStage = $event.data as StageModel;
    this.getPlanningLayerByStage(this.selectedStage);
    this.stageCodeValue = $event.data.code;
  }

  getPlanningLayerByStage(stage: StageModel) {
    for (let layer of this._layerlist.getAllLayers()) {
      switch (layer.code) {
        case "ITPIndustrialClusterDetail":
          this.loadDataIndustrialClusters(stage, layer);
          break;
        case "ITPIndustrialParkDetail":
          this.loadDataIndustrialPark(stage, layer);
          break;
        case "ITPMarketDetail":
          break;
        case "ITPSuperMarketDetail":
          break;
        case "ITPMallDetail":
          break;
        case "ITPPetrolDetail":
          break;
        case "ITPBusinessLPGDetail":
          break;
        case "ITPTradeSectorDetail":
          break;
        case "ITPElectricityEnergyDetail":
          break;
        case "ITPLogisticDetail":
          break;
        case "ITPFoodDetail":
          break;
        case "ITPMiningMineralDetail":
          break;
        case "ITPChemistryExplosiveDetail":
          break;
        case "ITPMechMetalDetail":
          break;
        default:
          break;
      }
    }
  }

  //#endregion stage

  //#region industrial cluster
  openIndustrialCluster() {
    if (!this.isShowIndustrialCluster) {
      this._industrialCluster.open();
      this.isShowIndustrialCluster = !this.isShowIndustrialCluster;
      this.closeOtherWidgets("industrial-cluster");
    }
    else this._industrialCluster.close();
  }

  closeIndustrialCluster() {
    this.isShowIndustrialCluster = false;
  }

  // get industrical cluster by stage planning
  loadDataIndustrialClusters(stage?: StageModel, layer?) {
    try {
      this.industrialClustersService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (stage && stage.code !== "") {
            this.listIndustrialCluster = result.data.filter(item => item.stageCode === stage.code)
          }
          else this.listIndustrialCluster = result.data;
          const objSelectFeature = {
            type: "single",
            data: [layer],
            checked: true
          }
          this.removeVisibleLayer(objSelectFeature.data[0]);
          if (this.listIndustrialCluster.length > 0) {
            let expression = '';
            for (let indClt of this.listIndustrialCluster) {
              expression = expression + ",'" + indClt.code + "'";
            }
            expression = "IndustrialClustersCode in (''" + expression + ")";
            this.toggleLayer(objSelectFeature, expression);
          } else {
            this.toast.warning(this.translate.instant("zoning-management-feature-not-found"));
          }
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
  //#endregion

  //#region market
  openMarket() {
    if (!this.isShowMarket) {
      this._market.open();
      this.isShowMarket = !this.isShowMarket;
      this.closeOtherWidgets("market");
    }
    else this._market.close();
  }

  closeMarket() {
    this.isShowMarket = false;
  }

  //#endregion market

  //#region supper market
  openSuperMarket() {
    if (!this.isShowSuperMarket) {
      this._supermarket.open();
      this.isShowSuperMarket = !this.isShowSuperMarket;
      this.closeOtherWidgets("supermarket");
    }
    else this._supermarket.close();
  }

  closeSuperMarket() {
    this.isShowSuperMarket = false;
  }
  //#endregion super market

  //#region mall
  openMall() {
    if (!this.isShowMall) {
      this._mall.open();
      this.isShowMall = !this.isShowMall;
      this.closeOtherWidgets("mall");
    }
    else this._mall.close();
  }

  closeMall() {
    this.isShowMall = false;
  }
  //#endregion

  //#region industrial park
  openIndustrialPark() {
    if (!this.isShowIndustrialPark) {
      this._industrialPark.open();
      this.isShowIndustrialPark = !this.isShowIndustrialPark;
      this.closeOtherWidgets("industrial-park");
    }
    else this._industrialPark.close();
  }

  closeIndustrialPark() {
    this.isShowIndustrialPark = false;
  }

  // get industrical park by stage planning
  loadDataIndustrialPark(stage?: StageModel, layer?) {
    try {
      this.industrialParkDetailService.getList("", "", "", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (stage && stage.code !== "") {
            this.listIndustrialPark = result.data.filter(item => item.stageCode === stage.code)
          }
          else this.listIndustrialPark = result.data;
          const objSelectFeature = {
            type: "single",
            data: [layer],
            checked: true
          }
          this.removeVisibleLayer(objSelectFeature.data[0]);
          if (this.listIndustrialPark.length > 0) {
            let expression = '';
            for (let indClt of this.listIndustrialPark) {
              expression = expression + ",'" + indClt.code + "'";
            }
            expression = "IndustrialParksCode in (''" + expression + ")";
            this.toggleLayer(objSelectFeature, expression);
          } else {
            this.toast.warning(this.translate.instant("zoning-management-feature-not-found"));
          }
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
  //#endregion

  //#region lpg
  openLpg() {
    if (!this.isShowLpg) {
      this._lpg.open();
      this.isShowLpg = !this.isShowLpg;
      this.closeOtherWidgets("plg");
    }
    else this._lpg.close();
  }

  closeLpg() {
    this.isShowLpg = false;
  }
  //#endregion lpg

  //#region petrol
  openPetrol() {
    if (!this.isShowPetrol) {
      this._petrol.open();
      this.isShowPetrol = !this.isShowPetrol;
      this.closeOtherWidgets("petrol");
    }
    else this._petrol.close();
  }

  closePetrol() {
    this.isShowPetrol = false;
  }
  //#endregion

  //#region trade sector
  openTradeSector() {
    if (!this.isShowTradeSector) {
      this._tradeSector.open();
      this.isShowTradeSector = !this.isShowTradeSector;
      this.closeOtherWidgets("tradesector");
    }
    else this._tradeSector.close();
  }

  closeTradeSector() {
    this.isShowTradeSector = false;
  }
  //#endregion

  //#region layer form
  openLayerForm(layerCode: string) {
    if (!this.isShowTradeSector) {
      this._layerForm.open(layerCode);
      this.isShowLayerForm = !this.isShowLayerForm;
      this.closeOtherWidgets("layerform");
    }
    else this._layerForm.close();
  }

  closeLayerForm() {
    this.isShowLayerForm = false;
  }
  //#endregion

  //#region electricity-energy
  openElectricityEnergy() {
    if (!this.isShowElectricityEnergy) {
      this._electricityEnergy.open();
      this.isShowElectricityEnergy = !this.isShowElectricityEnergy;
      this.closeOtherWidgets("electricityenergy");
    }
    else this._electricityEnergy.close();
  }

  closeElectricityEnergy() {
    this.isShowElectricityEnergy = false;
  }
  //#endregion electricity-energy

  //#region logistic
  openLogistic() {
    if (!this.isShowLogistic) {
      this._logisticsService.open();
      this.isShowLogistic = !this.isShowLogistic;
      this.closeOtherWidgets("logistic");
    }
    else this._logisticsService.close();
  }

  closeLogistic() {
    this.isShowLogistic = false;
  }
  //#endregion logistic

  //#region food
  openFood() {
    if (!this.isShowFood) {
      this._food.open();
      this.isShowFood = !this.isShowFood;
      this.closeOtherWidgets("food");
    }
    else this._food.close();
  }

  closeFood() {
    this.isShowFood = false;
  }
  //#endregion food 

  //#region mining mineral
  openMiningMineral() {
    if (!this.isShowMiningMineral) {
      this._miningMineral.open();
      this.isShowMiningMineral = !this.isShowMiningMineral;
      this.closeOtherWidgets("mining-mineral");
    }
    else this._miningMineral.close();
  }

  closeMiningMineral() {
    this.isShowMiningMineral = false;
  }
  //#endregion mining mỉneral

  //#region Chemistry Explosive 
  openChemistryExplosive() {
    if (!this.isShowChemistryExplosive) {
      this._chemistryExplosive.open();
      this.isShowChemistryExplosive = !this.isShowChemistryExplosive;
      this.closeOtherWidgets("chemistry-explosive");
    }
    else this._chemistryExplosive.close();
  }

  closeChemistryExplosive() {
    this.isShowChemistryExplosive = false;
  }
  //#endregion Chemistry Explosive

  //#region mech metal 
  openMechMetal() {
    if (!this.isShowMechMetal) {
      this._mechMetal.open();
      this.isShowMechMetal = !this.isShowMechMetal;
      this.closeOtherWidgets("mech-metal");
    }
    else this._mechMetal.close();
  }

  closeMechMetal() {
    this.isShowMechMetal = false;
  }
  //#endregion mech metal
}
