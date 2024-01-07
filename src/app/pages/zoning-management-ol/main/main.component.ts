import { Component, AfterViewInit, ViewChild, ElementRef, Input, ChangeDetectorRef } from '@angular/core';
import { ApiReturnModel, MapClickedModel, ShapeModel } from '@shared/models/global.model';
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
import { LayerListModel, LayerEditorModel, ClickResultModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { StageService } from '@app/pages/zoning-management-ol/shared/services/stage.service';
import { StageModel } from '../shared/models/stage.model';
import { PopupDataWardComponent } from '../reused/popup-data-ward/popup-data-ward.component';
import { LayerFormComponent } from '../layer-form/layer-form.component';
import { IndustrialClustersService } from '@app/pages/zoning-management-ol/shared/services/industrial-clusters.service';
import { MarketService } from '../shared/services/market.service';
import { IndustrialParkService } from '../shared/services/industrial-park.service';
import { SupermarketService } from '../shared/services/supermarket.service';
import { MallService } from '../shared/services/mall.service';
import { LpgService } from '../shared/services/lpg.service';
import { PetrolService } from '../shared/services/petrol.service';
import { ElecEnergyService } from '../shared/services/elec-energy.service';
import { LogisticService } from '../shared/services/logistic.service';
import { FoodService } from '../shared/services/food.service';
import { MiningMineralService } from '../shared/services/mining-mineral.service';
import { ChemistryExplosiveService } from '../shared/services/chemistry-explosive.service';
import { MechMetalService } from '../shared/services/mech-metal.service';
import { TradeSectorService } from '../shared/services/trade-sector.service';
import { LayerFormService } from '@app/pages/zoning-management-ol/shared/services/layer-form.service'

import { Map, Overlay, View, Geolocation, Feature } from 'ol';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { VectorImage, Tile } from 'ol/layer';
import { Coordinate } from 'ol/coordinate';
import { Draw, Modify, Snap } from 'ol/interaction';
import { Circle, Geometry, Point as PointOL, Polygon } from 'ol/geom';

import * as StyleConstant from '@app/core/map-ol/constants/style.const';
import TileSource from 'ol/source/Tile';
import { LayerListService } from '../shared/services/layerlist.service';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { CaptureType } from '@app/core/map-ol/enums/capture-type';
import { MeasureType } from '@app/core/map-ol/enums/measureType';
import html2canvas from 'html2canvas';
import { NgxCaptureComponent } from 'ngx-capture';
import { AddOnWidgetComponent } from '../widgets/add-on-widget/add-on-widget.component';
import { ActivatedRoute } from '@angular/router';
import { BasicService } from '@app/core/services/basic/basic.service';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { debounceTime, delay, distinctUntilChanged } from 'rxjs/operators';
import { Subject, Subscription, fromEvent } from 'rxjs';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements AfterViewInit {

  //#region Input, Output

  @ViewChild('map', { static: false })
  _mapElementRef?: ElementRef;
  @ViewChild('scaleLine') _scaleLineElementRef?: ElementRef;
  @ViewChild(PopupDataComponent) _popup: PopupDataComponent;
  @ViewChild(LayerListComponent) _layerlist: LayerListComponent;
  @ViewChild(SearchWidgetComponent) _searchWidgetComponent: SearchWidgetComponent;
  @ViewChild(EditorWidgetComponent) _editorWidgetComponent: EditorWidgetComponent;
  @ViewChild(PopupEditorComponent) _popupEditorComponent: PopupEditorComponent;
  @ViewChild(PopupDataWardComponent) _popupDataWard: PopupDataWardComponent;
  @ViewChild(LayerFormComponent) _layerForm: LayerFormComponent;
  @ViewChild(AddOnWidgetComponent) private _addOnWidgetComponent: AddOnWidgetComponent;
  @ViewChild(NgxCaptureComponent) private _ngxCaptureComponent: NgxCaptureComponent;

  @Input() data: any;

  //#endregion

  //#region Constant

  private readonly PROVINCE_NAME = GlobalVariables.provinceName;

  //#endregion

  //#region Variable

  //#region Variable (Map)

  // _map: any;
  // _view: any;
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
  isShowTradeSector: boolean = false;
  isShowLayerForm: boolean = false;
  showBtnLayerList: boolean = true;
  selectedFeatureLayer: SelectedLayers[] = [];
  selectedLayersObjClass: LayerEditorModel[] = [];
  selectedLayerToEditor: LayerListModel;
  addingFeatureData: any;
  addingFeatureDistWard: any;
  addingFeatureDistWardCoord: any;
  inputShapeEditor: ShapeModel;
  selectedLayerToSearchSpatial: LayerListModel;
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
  //chose ward
  isHiddenPopup: boolean = false;
  // popup editor
  selectedLayerToUpdate: LayerEditorModel;
  mapImageLayers: any;
  listLayers: LayerListModel[] = [];

  //#region Variable (Map)

  private _map: Map;
  private _view: View;
  private _districtTileLayer: Tile<TileSource>;
  private _wardTileLayer: Tile<TileSource>;
  private _districtVectorImageLayer: VectorImage<VectorSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _dataLayer: Tile<TileSource>;
  private _userPosition: Geolocation;
  private _userPositionLayer: VectorLayer<VectorSource>;
  private _singleHighlightLayer: VectorLayer<VectorSource>;
  private _singleHighlightLayerFullResolution: VectorLayer<VectorSource>;
  private _multiHighlightLayer: VectorLayer<VectorSource>;
  private _multiReviewImportFeatureLayer: VectorLayer<VectorSource>;
  private _drawCreateLayer: VectorLayer<VectorSource>;
  private _drawSearchLayer: VectorLayer<VectorSource>;
  private _modifyLayer: VectorLayer<VectorSource>;
  private _singleHighlightModifyLayer: VectorLayer<VectorSource>;
  private _measureLineLayer: VectorLayer<VectorSource>;
  private _measurePolygonLayer: VectorLayer<VectorSource>;
  private _drawCreate: Draw;
  private _drawSearch: Draw;
  private _drawMeasureLine: Draw;
  private _drawMeasurePolygon: Draw;
  private _overlayMeasureLine: Overlay;
  private _overlayMeasurePolygon: Overlay;
  private _modify: Modify;
  private _modifyMeasureLine: Modify;
  private _modifyMeasurePolygon: Modify;
  private _snapMeasureLine: Snap;
  private _snapMeasurePolygon: Snap;
  private _centerCircleRadius: Coordinate;
  private _circleRadius: number;

  //#endregion

  //#endregion

  //#region Variable (Permission)
  
  private $toggleFooterSubjectEvent: Subscription;

  //#endregion

  //#region Variable (Layer)

  // listLayers: LayerListModel[] = [];
  sortedListLayers: LayerListModel[] = [];
  selectedLayerFieldsSearch: LayerFieldsModel[];

  selectedFeatureId: string;
  selectedFeatureLayerCode: string;
  selectedFeatureLayerSubCode: string;

  //#endregion

  //#region Variable (Add-on)

  isCapturing: boolean;
  isCropScreen: boolean;

  //#endregion

  //#region Variable (General)

  // private $valueEmittedSubjectEvent: Subscription;
  private $mouseUpEvent: Subscription;
  private $mouseDownEvent: Subscription;
  private _mouseCaptureStart;
  private _mouseCaptureEnd;
  // valueEmitter = new Subject<any>();
  // valueEmitted$ = this.valueEmitter.asObservable();

  //#endregion
  
  //#endregion

  //#region Constructor

  constructor(
    private mapService: MapOLService,
    private layerListService: LayerListService,
    private pubSubService: PubSubService,
    private toast: ToastrService,
    private translate: TranslateService,
    private cdRef: ChangeDetectorRef,
    private stageService: StageService,
    private industrialClustersService: IndustrialClustersService,
    private authService: AuthService,
    private marketService: MarketService,
    private industrialParkService: IndustrialParkService,
    private supermarketService: SupermarketService,
    private mallService: MallService,
    private lpgService: LpgService,
    private petrolService: PetrolService,
    private elecEnergyService: ElecEnergyService,
    private logisticService: LogisticService,
    private foodService: FoodService,
    private miningMineralService: MiningMineralService,
    private chemistryExplosiveService: ChemistryExplosiveService,
    private mechMetalService: MechMetalService,
    private tradeSectorService: TradeSectorService,
    private layerFormService: LayerFormService,
    private basicService: BasicService,
    private activatedRoute: ActivatedRoute
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.selectedFeatureId = data.id ?? "";
      this.selectedFeatureLayerCode = data.layerCode ?? "";
      this.selectedFeatureLayerSubCode = data.layerSubCode ?? "";
    })

    this.$toggleFooterSubjectEvent = this.pubSubService.onToggleFooterSubjectEvent.pipe(delay(500)).subscribe(data => {
      this.handleRerenderMapAfterResizeBrowser();
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.loadDataStage();
    this.layerFormService.childEventListner().subscribe(data => {
      if (data.isCall) {
        this.choseLocation(data.layerCode);
      }
    });
  }

  ngAfterViewInit(): void {
    this.registryView();
    this.registryMap();
    this.registryMapTool();
    this.registryViewEvent();
    this.registryMapEvent();
    this.registryBaseLayer();
    this.getListLayer();
    this.registryFunctionLayer();
    this.registryFunctionLayerEvent();
    // this.initMap();
    // this.addAllLayersToMap();
    // this.cdRef.detectChanges();
    // this.mapService.onClick((e) => {
    //   if (e.geometry && e.attributes && e.attributes.name !== "draggablePoint") {
    //     let layer: FeatureLayer = e.layer;
    //     this.clickLayer = this.selectedFeatureLayer.filter(x => x.layer == layer)[0];
    //     this._objectId = e.attributes.OBJECTID;
    //     this.clickAttributes = e.attributes;
    //     if (this.clickLayer) {
    //       this.clickObjClass = this.selectedLayersObjClass.filter(x => x.code == this.clickLayer.code && x.subCode == this.clickLayer.subCode)[0];
    //     }
    //     this.getClickData(e.attributes);
    //     const shape = new ShapeModel();
    //     shape.type = e.geometry.type;
    //     if (e.geometry.type == 'polygon') {
    //       shape.coordinates = e.geometry.rings[0];
    //     } else if (e.geometry.type == 'point') {
    //       shape.coordinates = [];
    //       shape.coordinates[0] = e.geometry.longitude;
    //       shape.coordinates[1] = e.geometry.latitude;
    //     }
    //     this.inputShapeEditor = shape;
    //     this._popupEditor.inputShape = this.inputShapeEditor;
    //   } else {
    //     this._popup.close();
    //   }
    // });
    this.openLayerlist();
  }

  ngOnDestroy() {
    this.$toggleFooterSubjectEvent.unsubscribe();
    // this.$valueEmittedSubjectEvent.unsubscribe();
  }

  //#endregion

  //#region Map

  registryView() {
    this._view = this.mapService.initDefaultView();
  }

  registryMap() {
    this._map = this.mapService.initDefaultMap(this._mapElementRef, this._view);
  }

  registryMapTool() {
    const scaleLineHTMLElement = this._scaleLineElementRef?.nativeElement as HTMLElement;
    const scaleLineControl = this.mapService.initScaleLine(scaleLineHTMLElement);
    this._map.addControl(scaleLineControl);

    const innerScaleLineHTMLElement = scaleLineHTMLElement.querySelector('.ol-scale-line-inner') as HTMLElement;
    this.mapService.setStyleScaleLine(innerScaleLineHTMLElement);

    this._userPosition = this.mapService.initTrackPosition(this._view);
  }

  registryViewEvent() {
    // this._view.on('change:resolution', event => {
    //   // const extent = this._view.calculateExtent(this._map.getSize());
    //   // const source = this._districtTileLayer.getSource();
    //   // this.mapServiceOL.configureTilesOriginParam(source, extent, this._view.getZoom());
    // });
  }

  registryMapEvent() {
    this._map.on('click', event => {
      const resolution = this._view.getResolution();
      const pixel = event.pixel;
      const featureLikes = this._map.getFeaturesAtPixel(pixel);
      const features = featureLikes as Feature[];
      if (!features?.length) return;

      for (const feature of features) {
        // Không đánh dấu lớp Quận/huyện
        const isDistrictFeature = this._districtVectorImageLayer.getSource().hasFeature(feature);
        if (isDistrictFeature) continue;

        // Không đánh dấu lớp Phường/xã
        const isWardFeature = this._wardVectorImageLayer.getSource().hasFeature(feature);
        if (isWardFeature) continue;

        // Không đánh dấu cho marker mới tạo
        const isDrawCreateFeature = this._drawCreateLayer.getSource().hasFeature(feature);
        if (isDrawCreateFeature) continue;

        // Không đánh dấu cho feature tìm kiếm
        const isDrawSearchFeature = this._drawSearchLayer.getSource().hasFeature(feature);
        if (isDrawSearchFeature) continue;

        const dataId = feature.getProperties()['Id'];
        if (!dataId) continue;

        const layer = this.listLayers.find(element => {
          const source = element.vectorImageLayer?.getSource();
          if (!source) return;

          const hasFeature = source.hasFeature(feature);
          return hasFeature;
        });

        if (!layer) continue;

        const maxResolution = layer.vectorImageLayer.getMaxResolution();
        if (resolution > maxResolution) continue;

        this.mapService.removeFeature(this._singleHighlightLayer?.getSource());
        this.mapService.addFeature(this._singleHighlightLayer?.getSource(), feature);

        this.getDataSingleHighlightFeature(dataId, layer);

        break;
      }
    });

    // this._map.once('loadend', event => {
    //   // const extent = this._view.calculateExtent(this._map.getSize());
    //   // const source = this._districtTileLayer.getSource();
    //   // this.mapServiceOL.configureTilesOriginParam(source, extent);
    // });    

    // this.$valueEmittedSubjectEvent = this.valueEmitted$.pipe(
    //   debounceTime(200),
    //   distinctUntilChanged((prev, curr) =>
    //     prev.oldValue[0] === curr.oldValue[0] &&
    //     prev.oldValue[1] === curr.oldValue[1])
    //   )
    // .subscribe(event => {
    //   this._map.updateSize();
    // });

    // this._map.on('change:size', event => {
    //   this.valueEmitter.next(event);
    // });
  }

  registryBaseLayer() {
    const WMTSCapabilities = this.mapService.getMapproxyWMTSCapabilities();
    this._districtTileLayer = this.mapService.initDistrictTileLayerByWMTSCapabilities(WMTSCapabilities);
    // this._districtTileLayer = this.mapServiceOL.initDistrictTileLayer();
    // this._wardTileLayer = this.mapServiceOL.initWardTileLayerByWMTSCapabilities(WMTSCapabilities);
    // this._wardTileLayer = this.mapServiceOL.initWardTileLayer();

    this._districtVectorImageLayer = this.mapService.initDistrictVectorImageLayer();
    this._wardVectorImageLayer = this.mapService.initWardVectorImageLayer();

    this._map.addLayer(this._districtTileLayer);
    // this._map.addLayer(this._wardTileLayer);
    this._map.addLayer(this._districtVectorImageLayer);
    this._map.addLayer(this._wardVectorImageLayer);
  }

  registryDataLayer() {
    if (!this.sortedListLayers) return;

    for (const item of this.sortedListLayers) {
      const tileSource = this.mapService.initTileWMSSourceByCode(item.codeOnDb);
      const tileLayer = this.mapService.initTileLayer(tileSource);

      const vectorSource = this.mapService.initVectorSourceByCode(item.codeOnDb);
      const vectorImageLayer = this.mapService.initVectorImageLayer(vectorSource);
      vectorSource.once('featuresloadend', event => {
        tileLayer.setVisible(false);
        vectorImageLayer.setVisible(false);
        vectorImageLayer.setMaxResolution(tileLayer.getMaxResolution());

        if (!this.selectedFeatureId || !this.selectedFeatureLayerCode) return;

        const selectedLayer = this.sortedListLayers.find(layer => 
          layer.code === this.selectedFeatureLayerCode &&
          (
            !this.selectedFeatureLayerSubCode ||
            (
              this.selectedFeatureLayerSubCode &&
              layer.subCode === this.selectedFeatureLayerSubCode
            )
          )
        );

        if (!selectedLayer) return;

        const $event = {
          data: {
            id: {
              value: this.selectedFeatureId,
            }
          },
          layer: selectedLayer,
        };
        this.handleZoomToFeature($event);
        this.pubSubService.onSelectLayerPub(selectedLayer);
      });

      this._map.addLayer(tileLayer);
      this._map.addLayer(vectorImageLayer);

      item.tileLayer = tileLayer;
      item.vectorImageLayer = vectorImageLayer;
    }

  }

  registryFunctionLayer() {
    this._userPositionLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_USER_POSITION_LAYER_STYLE);
    this._multiHighlightLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_MULTI_HIGHLIGHT_LAYER_STYLE);
    this._singleHighlightLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE);
    this._singleHighlightLayerFullResolution = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE);
    this._singleHighlightLayerFullResolution.unset('maxResolution');
    this._multiReviewImportFeatureLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._drawCreateLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._drawSearchLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._singleHighlightModifyLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.STYLE_SINGLE_HIGHLIGHT_MODIFY_FEATURE);
    this._measureLineLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.STYLE_MEASURE_FEATURE);
    this._measurePolygonLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.STYLE_MEASURE_FEATURE);
    this._modifyLayer = this.mapService.initVectorLayer(new VectorSource());

    this._map.addLayer(this._userPositionLayer);
    this._map.addLayer(this._multiHighlightLayer);
    this._map.addLayer(this._singleHighlightLayer);
    this._map.addLayer(this._singleHighlightLayerFullResolution);
    this._map.addLayer(this._multiReviewImportFeatureLayer);
    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawSearchLayer);
    this._map.addLayer(this._singleHighlightModifyLayer);
    this._map.addLayer(this._measureLineLayer);
    this._map.addLayer(this._measurePolygonLayer);
    this._map.addLayer(this._modifyLayer);
  }

  registryFunctionLayerEvent() {
    this._userPosition.on('change:tracking', event => {
      const geolocation = event.target;
      const tracking = geolocation.getTracking();
      if (tracking) {
        geolocation.once('change:accuracyGeometry', event => {
          const geolocation = event.target;
          const coordinates = geolocation.getPosition();
          if (!coordinates) return;

          const positionFeature = this.mapService.initFeature(new PointOL(coordinates));
          const projection = this._userPosition.getProjection().getCode();
          const maxResolution = this._userPositionLayer.getMaxResolution();
          const zoom = this._view.getZoomForResolution(maxResolution);
          this.mapService.addFeature(this._userPositionLayer?.getSource(), positionFeature);
          this.mapService.goTo(this._view, coordinates, Math.ceil(zoom), projection);
        });
      } else {
        this.mapService.removeFeature(this._userPositionLayer?.getSource());
      }
    });

    this._singleHighlightLayer.getSource().on('addfeature', event => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp singleHighlightLayer là 1
      const features = this._singleHighlightLayer.getSource().getFeatures();
      if (features?.length > 1) {
        features.forEach(element => {
          if (element === feature) return;
          this._singleHighlightLayer.getSource().removeFeature(element);
        });
      }
    });

    this._singleHighlightLayerFullResolution.getSource().on('addfeature', event => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp singleHighlightLayer là 1
      const features = this._singleHighlightLayerFullResolution.getSource().getFeatures();
      if (features?.length > 1) {
        features.forEach(element => {
          if (element === feature) return;
          this._singleHighlightLayerFullResolution.getSource().removeFeature(element);
        });
      }
    });
  }


  //#endregion

  //#region Event

  //#region Event (List Layer Widget)

  handleToggleLayer($event) {
    const type = $event.type;
    const isVisible = $event.checked;
    const data = $event.data;
    if (type === "single") {
      const item = data?.length ? data[0] : undefined;
      const layer = this.sortedListLayers.find(layer => layer.code === item?.code && layer.subCode === item?.subCode);
      if (!layer) return;

      this.mapService.toggleLayer(layer.tileLayer, isVisible);
      this.mapService.toggleLayer(layer.vectorImageLayer, isVisible);

      if (!isVisible) {
        const features = layer.vectorImageLayer.getSource().getFeatures();
        features.forEach(feature => {
          const featureId = feature.getId();
          this.mapService.removeFeature(this._singleHighlightLayer?.getSource(), featureId);
        });
      }
    } else if (type === "all") {
      data?.forEach(element => {
        const layer = this.sortedListLayers.find(layer => layer.code === element.code && layer.subCode === element.subCode);
        if (!layer) return;

        this.mapService.toggleLayer(layer.tileLayer, isVisible);
        this.mapService.toggleLayer(layer.vectorImageLayer, isVisible);
      });

      if (!isVisible) {
        this.mapService.removeFeature(this._singleHighlightLayer?.getSource());
      }
    }
  }

  //#endregion

  //#region Event (Search Widget)

  handleSelectLayerSearch($event) {
    const { code, subCode } = $event;
    this.abortAllEvent();
    this.getLayerFields(code, subCode);
  }

  handleDrawSearch($event) {
    const { layer, shapeType, radius } = $event;
    this._circleRadius = radius;
    if (!layer || !shapeType) return;

    this.abortAllEvent();
    const layerSource = layer.vectorImageLayer.getSource();
    const drawSearchSource = this._drawSearchLayer.getSource();
    const multiHighlightSource = this._multiHighlightLayer.getSource();

    if (shapeType !== DrawType.CircleChangeRadius) {
      this._centerCircleRadius = undefined;
    }

    switch (shapeType) {
      case DrawType.Box:
      case DrawType.Circle:
      case DrawType.PolygonFreehand:
        this._drawSearch = this.mapService.initDrawInteraction(drawSearchSource, shapeType);
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawend', event => {
          const feature = event.feature;

          const features = this.mapService.getIntersectFeature(layerSource, feature);
          multiHighlightSource.addFeatures(features);

          const listDataId = features.map(element => element.get('Id'));
          this.getDataMultiHighlightFeature(listDataId, layer);

          this._map.removeInteraction(this._drawSearch);
        });
        break;

      case DrawType.CircleRadius:
        this._drawSearch = this.mapService.initDrawInteraction(drawSearchSource, shapeType);
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawstart', event => {
          const feature = event.feature;
          const geometry = feature.getGeometry();
          const circle = geometry as Circle;
          if (this._centerCircleRadius) circle.setCenter(this._centerCircleRadius);
          circle.setRadius(this._circleRadius);

          const features = this.mapService.getIntersectFeature(layerSource, feature);
          multiHighlightSource.addFeatures(features);

          const listDataId = features.map(element => element.get('Id'));
          this.getDataMultiHighlightFeature(listDataId, layer);

          this._drawSearch.finishDrawing();
        });

        this._drawSearch.on('drawend', event => {
          const geometry = event.feature.getGeometry();
          const circle = geometry as Circle;
          this._centerCircleRadius = circle.getCenter();
          this._map.removeInteraction(this._drawSearch);
          return;
        });
        break;

      case DrawType.CircleChangeRadius:
        if (!this._centerCircleRadius) break;
        const circle = this.mapService.initCircleGeometry(this._centerCircleRadius, radius)

        const feature = this.mapService.initFeature(new PointOL(this._centerCircleRadius));
        feature.setGeometry(circle);

        this._drawSearchLayer.getSource().addFeature(feature);

        const features = this.mapService.getIntersectFeature(layerSource, feature);
        multiHighlightSource.addFeatures(features);

        const listDataId = features.map(element => element.get('Id'));
        this.getDataMultiHighlightFeature(listDataId, layer);
        break;

      default:
        this.mapService.clearInteractionsByType(this._map, this._drawSearch);
        break;
    }
  }

  handleClearDrawSearch($event) {
    if (!this._drawSearch) return;

    this.abortDrawSearchEvent();
    this._drawSearch = undefined;
  }

  handleRefreshDrawSearch($event) {
    if (!this._drawSearch) return;

    this.abortDrawSearchEvent();
    this._centerCircleRadius = undefined;
    this._map.addInteraction(this._drawSearch);
  }

  handleExportDataDrawSearchToExcel($event) {
    const { data, layer } = $event;

    const searchLayer = {
      code: layer.code,
      subCode: layer.subCode,
      name: layer.name
    } as LayerEditorModel;

    if (!data?.length) return;

    const listDataId = data.map(element => element.id.value);
    this.exportDataDrawSearchToExcel(listDataId, searchLayer);
  }

  handleExportDataAttributeSearchToExcel($event) {
    const { searchKey, layer } = $event;
    if (!layer) return;

    this.exportDataAttributeSearchToExcel(searchKey, layer);
  }

  //#endregion

  //#region Event (Editor Widget)

  //#endregion

  //#region Event (Popup)

  closePopupData() {
    this.mapService.removeFeature(this._singleHighlightLayer.getSource());
    // this._popup.close();
  }

  handleCloseSearchWidget() {
    this.isShowSearchWidget = false;
    this.abortDrawSearchEvent();
  }

  //#endregion

  //#region Event (Map)

  handleRerenderMapAfterResizeBrowser() {
    this._map.updateSize();
  }

  handleZoomToFeature($event) {
    const data = $event.data;
    const layer = $event.layer as LayerListModel;
    if (!data || !layer) return;

    const dataId = data.id.value;
    const source = layer.vectorImageLayer.getSource();
    const singleHighlightSource = this._singleHighlightLayer.getSource();
    if (!dataId || !source || !singleHighlightSource) return;

    const features = source.getFeatures();
    if (!features?.length) return;

    const feature = features.find(element => element.get('Id') === dataId);
    if (!feature) return;

    this.getDataSingleHighlightFeature(dataId, layer);

    singleHighlightSource.addFeature(feature);

    const geometry = feature.getGeometry();
    const coordinates = (geometry as PointOL | Polygon).getFirstCoordinate();
    const maxResolution = this._singleHighlightLayer.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    this.mapService.goTo(this._view, coordinates, Math.ceil(zoom));
  }

  handleZoom($event) {
    const stepZoom = Number($event);
    if (isNaN(stepZoom)) return;

    this.mapService.adjustZoomView(this._view, stepZoom);
  }

  handleGoToHome($event) {
    this.mapService.goTo(this._view);
  }

  handleTrackPosition($event) {
    const tracking = Boolean($event);
    this._userPosition.setTracking(tracking);
  }

  //#endregion

  //#region Event (Add-on)

  handleMeasure($event) {
    this._abortDrawSearchEvent();
    this._abortDrawCreateEvent();
    this._abortDrawUpdateEvent();
    this._abortReviewImportFeatureEvent();
    const type = $event as MeasureType;
    let measureTooltipElement: HTMLElement;
    let measureTooltip: Overlay;

    const polygonElement = this._overlayMeasurePolygon?.getElement();
    const lineElement = this._overlayMeasureLine?.getElement();

    switch (type) {
      case MeasureType.Area:
        this._toggleDrawMeasureTool(MeasureType.Area);

        if (polygonElement) polygonElement.hidden = false;
        if (lineElement) lineElement.hidden = true;
        if (this._drawMeasurePolygon) break;

        measureTooltipElement = document.createElement('div');
        this.mapService.setStyleOverlay(measureTooltipElement);
        measureTooltip = this.mapService.createHelpTooltip(measureTooltipElement);
        this._overlayMeasurePolygon = measureTooltip;
        this._map.addOverlay(measureTooltip);

        this._drawMeasurePolygon = this.mapService.initDrawInteraction(this._measurePolygonLayer.getSource(), DrawType.Polygon, StyleConstant.STYLE_MEASURE_DRAW);
        this._modifyMeasurePolygon = this.mapService.initModifyInteraction(this._measurePolygonLayer);
        this._snapMeasurePolygon = this.mapService.initSnapInteraction(this._measurePolygonLayer.getSource());
        this._map.addInteraction(this._drawMeasurePolygon);
        this._map.addInteraction(this._modifyMeasurePolygon);
        this._map.addInteraction(this._snapMeasurePolygon);

        this._drawMeasurePolygon.on('drawstart', event => {
          const feature = event.feature;
          feature.getGeometry().on('change', event => {
            const geom = event.target;
            const output = this.mapService.formatArea(geom);
            const tooltipCoord = geom.getInteriorPoint().getCoordinates();
            const polygonElement = this._overlayMeasurePolygon?.getElement();
            if (polygonElement) {
              polygonElement.innerHTML = output;
            }
            measureTooltip.setPosition(tooltipCoord);
          });
        });

        this._drawMeasurePolygon.on('drawend', event => {
          measureTooltip.setOffset([0, -7]);
          measureTooltipElement = null;
          this.mapService.createMeasureTooltip(measureTooltipElement);
          this._map.removeInteraction(this._drawMeasurePolygon);
        });

        break;
      case MeasureType.Distance:
        this._toggleDrawMeasureTool(MeasureType.Distance);

        if (polygonElement) polygonElement.hidden = true;
        if (lineElement) lineElement.hidden = false;
        if (this._drawMeasureLine) break;

        measureTooltipElement = document.createElement('div');
        this.mapService.setStyleOverlay(measureTooltipElement);
        measureTooltip = this.mapService.createHelpTooltip(measureTooltipElement);
        this._overlayMeasureLine = measureTooltip;
        this._map.addOverlay(measureTooltip);

        this._drawMeasureLine = this.mapService.initDrawInteraction(this._measureLineLayer.getSource(), DrawType.LineString, StyleConstant.STYLE_MEASURE_DRAW);
        this._modifyMeasureLine = this.mapService.initModifyInteraction(this._measureLineLayer);
        this._snapMeasureLine = this.mapService.initSnapInteraction(this._measureLineLayer.getSource());
        this._map.addInteraction(this._drawMeasureLine);
        this._map.addInteraction(this._modifyMeasureLine);
        this._map.addInteraction(this._snapMeasureLine);

        this._drawMeasureLine.on('drawstart', event => {
          const feature = event.feature;
          feature.getGeometry().on('change', event => {
            const geom = event.target;
            const output = this.mapService.formatLength(geom);
            const tooltipCoord = geom.getLastCoordinate();
            const polygonElement = this._overlayMeasureLine?.getElement();
            if (polygonElement) {
              polygonElement.innerHTML = output;
            }
            measureTooltip.setPosition(tooltipCoord);
          });
        });

        this._drawMeasureLine.on('drawend', event => {
          measureTooltip.setOffset([0, -7]);
          measureTooltipElement = null;
          this.mapService.createMeasureTooltip(measureTooltipElement);
          this._map.removeInteraction(this._drawMeasureLine);
        });

        break;
      case MeasureType.Refresh:
        if (this._measurePolygonLayer.getOpacity()) {
          if (polygonElement) polygonElement.parentNode?.removeChild(polygonElement);
          this._abortDrawMeasureEvent(MeasureType.Area);
          this.handleMeasure(MeasureType.Area);
        }
        else if (this._measureLineLayer.getOpacity()) {
          if (lineElement) lineElement.parentNode?.removeChild(lineElement);
          this._abortDrawMeasureEvent(MeasureType.Distance);
          this.handleMeasure(MeasureType.Distance);
        }
        break;
      case MeasureType.Delete:
        if (polygonElement) polygonElement.parentNode?.removeChild(polygonElement);
        if (lineElement) lineElement.parentNode?.removeChild(lineElement);
        this._abortDrawMeasureEvent();
        break;
      default:
        break;
    }
  }

  handleCapture($event) {
    if (!$event) return;
    const self = this;
    const captureType = $event as CaptureType;
    if (captureType === CaptureType.FullScreen) {
      const screenshot = self._mapElementRef.nativeElement;
      self.isCapturing = true;
      const config = { scale: 1.2, useCORS: true };
      setTimeout(() => {
        html2canvas(screenshot, config).then(function(canvas) {
          canvas.toBlob(function(blob) {
            const link = document.createElement("a");
            link.download = "screenshot.png";
            link.href = URL.createObjectURL(blob);
            link.click();
          },'image/png');
        }).catch(console.error).finally(() => {
          self.isCapturing = false;
        });
      }, 100);
    } else {
      self.isCropScreen = true;
      const sidebar = document.getElementById('sidebar');
      if (sidebar) {
        sidebar.style.position = 'relative';
        sidebar.style.zIndex = '10002';
      }
      const captureScreen = document.querySelector('.wrapper-crop-screen .overlay') as HTMLElement;
      if (captureScreen) {
        captureScreen.style.cursor = 'crosshair';
      }
      
      this.$mouseDownEvent = fromEvent(document.body, 'mousedown').subscribe(e => {
        const event = e as MouseEvent;
        this._mouseCaptureStart = {
          x: event.pageX,
          y: event.pageY,
        };
      });
      
      this.$mouseUpEvent = fromEvent(document.body, 'mouseup').subscribe(e => {
        const event = e as MouseEvent;
        this._mouseCaptureEnd = {
          x: event.pageX,
          y: event.pageY,
        };
      });
    }
  }

  handleSaveImage($event) {
    if (!$event) return;
    const self = this;
    self.isCapturing = true;
    self.isCropScreen = false;

    // Tính toán, trừ kích thước của sidebar
    const mouseStart = self._ngxCaptureComponent.mouseStart;
    const screenshot = self._mapElementRef.nativeElement;
    const sidebar = document.getElementById('sidebar');
    const sidebarBound = sidebar.getBoundingClientRect();
    const windowWidth = window.innerWidth;
    const sidebarWidth = windowWidth > sidebarBound.left ? sidebarBound.width : 0;

    const startPositionX = this._mouseCaptureStart.x < this._mouseCaptureEnd.x ? this._mouseCaptureStart.x : this._mouseCaptureEnd.x;
    const startPositionY = this._mouseCaptureStart.y < this._mouseCaptureEnd.y ? this._mouseCaptureStart.y : this._mouseCaptureEnd.y;
    const endPositionX = this._mouseCaptureStart.x > this._mouseCaptureEnd.x ? this._mouseCaptureStart.x : this._mouseCaptureEnd.x;
    const endPositionY = this._mouseCaptureStart.y > this._mouseCaptureEnd.y ? this._mouseCaptureStart.y : this._mouseCaptureEnd.y;

    this.$mouseUpEvent.unsubscribe();
    this.$mouseDownEvent.unsubscribe();

    var i = new Image();
    i.onload = function(){
      const config = { 
        scale: 1.2,
        useCORS: true,
        height: endPositionY - startPositionY,
        width: endPositionX - startPositionX,
        x: startPositionX - sidebarWidth,
        y: startPositionY,
        // height: i.height,
        // width: i.width,
        // x: mouseStart.x - sidebarWidth,
        // y: mouseStart.y,
      };
      setTimeout(() => {
        html2canvas(screenshot, config).then(function(canvas) {
          canvas.toBlob(function(blob) {
            const link = document.createElement("a");
            link.download = "screenshot.png";
            link.href = URL.createObjectURL(blob);
            link.click();
          },'image/png');
          sidebar.removeAttribute('style');
        }).catch(console.error).finally(() => {
          self.isCapturing = false;
        });
      }, 100);
    };
    i.src = $event;
  }

  //#endregion

  //#endregion

  //#region Event (Stage Dropdownlist)

  onSelectStage($event) {
    this.selectedStage = $event.data as StageModel;
    this.getPlanningLayerByStage(this.selectedStage);
    this.stageCodeValue = $event.data.code;
  }

  getPlanningLayerByStage(stage: StageModel) {
    const listVisibleLayer = this.sortedListLayers.filter(element => element.vectorImageLayer?.getVisible());
    this.mapService.removeFeature(this._singleHighlightLayer.getSource());
    this._popup.close();
    for (const layer of listVisibleLayer) {
      switch (layer.code) {
        case "ITPIndustrialClusterDetail":
          this.loadDataPlanningByStage(stage, layer, 'IndustrialClustersCode', this.industrialClustersService);
          break;
        case "ITPIndustrialParkDetail":
          this.loadDataPlanningByStage(stage, layer, 'IndustrialParksCode', this.industrialParkService);
          break;
        case "ITPMarketDetail":
          this.loadDataPlanningByStage(stage, layer, 'MarketsCode', this.marketService);
          break;
        case "ITPSuperMarketDetail":
          this.loadDataPlanningByStage(stage, layer, 'SuperMarketCode', this.supermarketService);
          break;
        case "ITPMallDetail":
          this.loadDataPlanningByStage(stage, layer, 'MallCode', this.mallService);
          break;
        case "ITPPetrolDetail":
          this.loadDataPlanningByStage(stage, layer, 'PetrolCode', this.petrolService);
          break;
        case "ITPBusinessLPGDetail":
          this.loadDataPlanningByStage(stage, layer, 'BusinessLPGCode', this.lpgService);
          break;
        case "ITPTradeSectorDetail":
          this.loadDataPlanningByStage(stage, layer, 'TradeSectorCode', this.tradeSectorService);
          break;
        case "ITPElectricityEnergyDetail":
          this.loadDataPlanningByStage(stage, layer, 'ElectricityAndEnergyCode', this.elecEnergyService);
          break;
        case "ITPLogisticDetail":
          this.loadDataPlanningByStage(stage, layer, 'LogisticsServiceCode', this.logisticService);
          break;
        case "ITPFoodDetail":
          this.loadDataPlanningByStage(stage, layer, 'FoodCode', this.foodService);
          break;
        case "ITPMiningMineralDetail":
          this.loadDataPlanningByStage(stage, layer, 'MiningAndMineralCode', this.miningMineralService);
          break;
        case "ITPChemistryExplosiveDetail":
          this.loadDataPlanningByStage(stage, layer, 'ChemistryAndExplosivesCode', this.chemistryExplosiveService);
          break;
        case "ITPMechMetalDetail":
          this.loadDataPlanningByStage(stage, layer, 'MechanicalAndMetallurgicalCode', this.mechMetalService);
          break;
        default:
          break;
      }
    }
  }

  //#endregion

  //#endregion

  //#region Data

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
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  getListLayer() {
    this.layerListService.getList("name", "asc", "").subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
        this.sortedListLayers = [...this.listLayers].sort((curr, prev) => curr.shapeType < prev.shapeType ? 1 : curr.shapeType > prev.shapeType ? -1 : 0);
        this.sortedListLayers = this.sortedListLayers.map(element => {
          const subCode = element.subCode ? "_" + element.subCode : "";
          element.codeOnDb = element.codeOnDb + subCode;
          return element;
        });
        this.registryDataLayer();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getDataSingleHighlightFeature(dataId: string, layer: LayerListModel) {
    this.basicService.setParamsURL({
      id: dataId,
      layerCode: layer.code,
      layerSubCode: layer.subCode
    });

    this.mapService.getZoningFeatureOfLayerById(dataId, layer.code, layer.subCode).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data as ClickResultModel;
        if (data) {
          this.openPopupData(layer.name, layer.code, layer.subCode, data);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getLayerFields(layerCode, layerSubCode, callback?: Function) {
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(response => {
      const result = response as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data as LayerFieldsModel[];
        this.selectedLayerFieldsSearch = data;

        if (callback instanceof Function) {
          callback(data);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }



  getDataMultiHighlightFeature(listDataId: string[], layer: LayerListModel) {
    if (!listDataId?.length || !layer) {
      this._searchWidgetComponent.showDataDrawSearch([]);
      return;
    }

    this.mapService.getZoningFeatureOfLayerByListId(listDataId, layer).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result?.data?.data;
        if (!data?.length) return;

        this._searchWidgetComponent.showDataDrawSearch(data);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  exportDataDrawSearchToExcel(listDataId: string[], searchLayer: LayerEditorModel) {
    this.mapService.exportDrawSearchZoningDataToExcel(listDataId, searchLayer).subscribe(rs => {
      Basic.exportExcelbyidsITP(rs, searchLayer.code);
    }, error => {
      this.toast.error(error.message);
    });
  }

  exportDataAttributeSearchToExcel(searchKey: string, layer: LayerEditorModel) {
    this.mapService.exportAttributeSearchZoningDataToExcel(layer.code, layer.subCode, searchKey).subscribe(rs => {
      Basic.exportExcel(rs, layer.code);
    }, error => {
      this.toast.error(error.message);
    })
  }


  //#endregion

  //#region Method

  abortDrawSearchEvent() {
    this.mapService.clearInteractionsByType(this._map, this._drawSearch);
    this._drawSearchLayer.getSource().clear();
    this._multiHighlightLayer.getSource().clear();
    this._searchWidgetComponent?.clearAttributesSearch();
  }

  abortDrawCreateEvent() {
    this.mapService.clearInteractionsByType(this._map, this._drawCreate);
    this._drawCreateLayer.getSource().clear();
    // this._editorWidgetComponent?.clearResultDrawCreate();
  }

  abortDrawUpdateEvent() {
    this.mapService.clearInteractionsByType(this._map, this._modify);
    this._modifyLayer.getSource().clear();
    this._singleHighlightModifyLayer.getSource().clear();
    // this._popupEditorComponent?.close();
  }

  abortReviewImportFeatureEvent() {
    this._multiReviewImportFeatureLayer.getSource().clear();
  }

  abortAllEvent() {
    this.abortDrawSearchEvent();
    this.abortDrawCreateEvent();
    this.abortDrawUpdateEvent();
    this.abortReviewImportFeatureEvent();
  }

  checkIntersectFeature(source: VectorSource, type: string, coordinates: Coordinate | Coordinate[][]): string {
    let messageError = 'editor-widget-error_geometry_invalid';
    if (!source || !type || !coordinates) return messageError;

    let geometry: Geometry;
    if (type === DrawType.Point) {
      geometry = this.mapService.initCircleGeometry(coordinates as Coordinate);
      messageError = 'editor-widget-error_point_intersect';
    }
    else if (type === DrawType.Polygon) {
      geometry = new Polygon(coordinates);
      messageError = 'editor-widget-error_polygon_intersect';
    }

    if (!geometry) {
      return messageError;
    }

    const feature = this.mapService.initFeature(geometry);
    const features = this.mapService.getIntersectFeature(source, feature);
    if (features?.length === 0) {
      messageError = undefined;
    }
    return messageError;
  }


  openLayerlist() {
    if (!this.isShowLayerList) {
      this._layerlist.open();
      this.isShowLayerList = !this.isShowLayerList;
      this.closeOtherWidgets("layerlist");
    }
    else this._layerlist.close();
  }

  openPopupData(layerName: string, layerCode: string, layerSubCode: string, data: any) {
    // this.popupDataComponent.open(layerName, data, layerCode, layerSubCode);
    this._popup.open(layerName, data, layerCode, layerSubCode);
    // this.popupEditorComponent.close();
  }

  closeOtherWidgets(openWidget: string) {
    switch (openWidget) {
      case "layerlist":
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        break;
      case "search-widget":
        this._layerlist.close();
        this._editorWidgetComponent.close();
        break;
      case "editor-widget":
        this._layerlist.close();
        this._searchWidgetComponent.close();
        break;
      case "changetype":
        this._layerlist.close();
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        break;
      case "industrial-cluster":
        // this._layerlist.close();
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "industrial-park":
        // this._layerlist.close();
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "market":
        // this._layerlist.close();
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "supermarket":
        // this._layerlist.close();
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "mall":
        // this._layerlist.close();
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "lpg":
        // this._layerlist.close();
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "petrol":
        // this._layerlist.close();
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "tradesector":
        // this._layerlist.close();
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "layerform":
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "electricityenergy":
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "logistic":
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "food":
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "mining-mineral":
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "chemistry-explosive":
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      case "mech-metal":
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        this._popupEditorComponent.close();
        this._popup.close();
        break;
      default:
        break;
    }
  }


  //#endregion

  //#region Main Func

  refreshFeatureLayer(code: string, subCode: string) {
    let featureLayer;
    if (featureLayer) featureLayer.refresh();
  }
  //#endregion

  //#region Toggle Basemap
  toogleBasemap(type) {
  }
  //#endregion

  //#region Layerlist

  closeLayerlist() {
    this.isShowLayerList = false;
  }

  removeVisibleLayer(data) {
    this.selectedFeatureLayer = Basic.removeObj(this.selectedFeatureLayer, data);
    this.selectedLayersObjClass = this.removeObj(this.selectedLayersObjClass, data)
  }

  removeAllVisibleLayer() {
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
  }
  //#endregion

  //#region Search Widget
  openSearchWidget() {
    if (!this.isShowSearchWidget) {
      this._searchWidgetComponent.open();
      this.isShowSearchWidget = !this.isShowSearchWidget;
      this.closeOtherWidgets("search-widget");
    }
    else this._searchWidgetComponent.close();
  }

  closeSearchWidget() {
    this.isShowSearchWidget = false;
  }

  //#endregion

  //#region Editor Widget
  openEditorWidget() {
    if (!this.isShowEditorWidget) {
      if (this._layerlist.getSelectedLayers().length > 0) {
        this._layerlist.toggleAllLayer(this._layerlist.listLayers, false);
      }
      this._editorWidgetComponent.open();
      this.isShowEditorWidget = !this.isShowEditorWidget;
      this.closeOtherWidgets("editor-widget");
    }
    else this._editorWidgetComponent.close();
  }

  onSelectLayerEditor($event) {
    this._popupEditorComponent.close();

    this.abortAllEvent();

    this.selectedLayerToEditor = $event;
    this.getLayerFields(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode);

    const drawSource = this._drawCreateLayer.getSource();
    const shapeType = this.selectedLayerToEditor.shapeType;
    if (shapeType === DrawType.Point) {
      this._drawCreate = this.mapService.initDrawInteraction(drawSource, shapeType);
      this._map.addInteraction(this._drawCreate);

      this._drawCreate.on('drawend', event => {
        const geometry = event.feature.getGeometry();
        const point = geometry as PointOL;
        const coordinate = point.getCoordinates();

        const districtVectorImageSource = this._districtVectorImageLayer.getSource();
        const wardVectorImageSource = this._wardVectorImageLayer.getSource();
        const districtProperties = this.mapService.getDistrictPropertiesFeature(districtVectorImageSource, coordinate);
        const wardProperties = this.mapService.getWardPropertiesFeature(wardVectorImageSource, coordinate);

        const result: MapClickedModel = {
          district: districtProperties,
          ward: wardProperties,
          shape: {
            type: shapeType,
            coordinates: coordinate
          },
        };

        this.addingFeatureDistWardCoord = result;

        // Kiểm tra ngoài tỉnh
        if (!districtProperties || !wardProperties) {
          result.error = "editor-widget-add_feature_error";
        }

        // Kiểm tra điểm/vùng trùng nhau
        const messageError = this.checkIntersectFeature(this.selectedLayerToEditor?.vectorImageLayer?.getSource(), shapeType, coordinate);
        if (messageError) {
          result.error = messageError;
        }

        this._editorWidgetComponent.onAddingFeature(result);

        this._map.removeInteraction(this._drawCreate);
      });
    }
  }

  onActionEditor($event) {
    if ($event.type == "submit") {
      this.openPopupCreate(this.selectedLayerToEditor);
    }
    else if ($event.type == "refresh") {
      // this.mapService.resetDraw();
      this.abortAllEvent();
      this.onSelectLayerEditor(this.selectedLayerToEditor);
    }
    else if ($event.type == "cancel") {
      this.abortAllEvent();
      // this.mapService.resetDraw();
    }
  }

  closeEditorWidget() {
    this.isShowEditorWidget = false;
    this._popupEditorComponent.close();
    // this.mapService.resetDraw();
  }

  dataProcessingForActionObj(data) {
    let obj = {}
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any
      if (!_value) continue;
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
    this._popupEditorComponent.close();
    // this.mapService.resetDraw();

    //publish to editor widget
    this._editorWidgetComponent.onAddingSuccess();
  }

  //#endregion

  //#region popup create/editor
  openPopupCreateFeature(layer: LayerListModel) {
    let layerEditor = {
      name: layer.name,
      code: layer.code,
      subCode: layer.subCode
    } as LayerEditorModel;
    // this._popupEditorComponent.open(layerEditor);
  }

  onSubmitPopupCreate($event) {
    this.addFeature($event);
  }

  onSavePopupUpdate($event) {
    const data = $event.data;
    const obj = this.dataProcessingForActionObj(data) as any;
    const layer = this.selectedLayerToUpdate as LayerListModel;

    if (layer.shapeType === DrawType.Point) {
      // Kiểm tra điểm/vùng trùng nhau
      const messageError = this.checkIntersectFeature(layer?.vectorImageLayer?.getSource(), obj?.shape?.type, obj?.shape?.coordinates);
      if (messageError) {
        this.toast.error(this.translate.instant(messageError));
        return;
      }
    }

    const coordinates = obj?.shape?.coordinates;
    if (coordinates) {
      const districtVectorImageSource = this._districtVectorImageLayer.getSource();
      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const districtProperties = this.mapService.getDistrictPropertiesFeature(districtVectorImageSource, coordinates);
      const wardProperties = this.mapService.getWardPropertiesFeature(wardVectorImageSource, coordinates);

      if (!districtProperties || !wardProperties) {
        this.toast.error(this.translate.instant("editor-widget-add_feature_error").replace("{provinceName}", this.PROVINCE_NAME));
        return;
      }

      obj.district = districtProperties;
      obj.ward = wardProperties;
    }

    this.updateFeature(layer, $event.id, obj);
  }

  openPopupCreate(layer: LayerListModel) {
    let layerEditor = {
      name: layer.name,
      code: layer.code,
      subCode: layer.subCode
    } as LayerEditorModel;
    this._popupEditorComponent.open(layerEditor);
  }

  closePopupEditor($event) {
    this._map.removeInteraction(this._modify);
    this._modify = undefined;

    this.mapService.removeFeature(this._singleHighlightModifyLayer?.getSource());
    this.mapService.removeFeature(this._modifyLayer?.getSource());
  }

  addFeature(data: object) {
    let obj = this.dataProcessingForActionObj(data) as any;
    //create shape
    obj['shape'] = {
      type: this.selectedLayerToEditor.shapeType,
      coordinates: this.addingFeatureDistWardCoord.shape.coordinates
    }

    //create dist/ward
    if (this.selectedLayerToEditor.shapeType === "Point") {
      obj['district'] = {
        code: this.addingFeatureDistWardCoord.district.code,
      }
      obj['ward'] = {
        code: this.addingFeatureDistWardCoord.ward.code,
      }
    }
    try {
      this.mapService.addZoningFeatureToLayer(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode, obj).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.refreshFeatureLayer(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode);
          this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayerToEditor.name);
          // publish add success to Editor Widget
          this.publishAddingSuccess();

          this._map.removeInteraction(this._drawCreate);
          this._drawCreate = undefined;

          const layer = this.sortedListLayers.find(element => element.code === this.selectedLayerToEditor.code && element.subCode === this.selectedLayerToEditor.subCode);
          layer?.vectorImageLayer?.getSource()?.refresh();

          const type = this.selectedLayerToEditor.shapeType as DrawType;
          const coordinates = this.addingFeatureDistWardCoord.shape.coordinates;
          this.mapService.reloadTileByExtent(this._view, layer.tileLayer.getSource(), coordinates, type);
          layer.vectorImageLayer.getSource().refresh();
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

  updateFeature(layer: LayerListModel, featureId: string, data: object) {
    const layerCode = layer.code;
    const layerSubCode = layer.subCode;
    // let obj = this.dataProcessingForActionObj(data) as any;
    try {
      this.mapService.updateZoningFeatureToLayer(layerCode, layerSubCode, featureId, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("editor-widget-update_success") + this.selectedLayerToUpdate.name);
          const layer = this.sortedListLayers.find(element => element.code === layerCode);
          const source = layer?.tileLayer?.getSource();

          this._map.removeInteraction(this._modify);
          this._modify = undefined;

          const feature = this.mapService.getFirstOrDefaultFeature(this._singleHighlightLayer?.getSource());
          const geometry = feature.getGeometry();
          const extent = geometry.getExtent();
          this.mapService.reloadTileByExtent(this._view, source, extent, geometry.getType() as DrawType);

          const featureModify = this.mapService.getFirstOrDefaultFeature(this._modifyLayer?.getSource());
          const geometryModify = featureModify.getGeometry();
          const extentModify = geometryModify.getExtent();
          this.mapService.reloadTileByExtent(this._view, source, extentModify, geometryModify.getType() as DrawType);

          this.mapService.removeFeature(this._singleHighlightLayer?.getSource());
          this.mapService.removeFeature(this._singleHighlightModifyLayer?.getSource());
          this.mapService.removeFeature(this._modifyLayer?.getSource());

          layer.vectorImageLayer.getSource().refresh();

          this._popupEditorComponent.close();
          this._popup.close();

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

  deleteFeature($event) {
    // const featureLayer = this.clickLayer.layer;
    // const query = featureLayer.createQuery();
    // query.objectIds = [this._objectId];
    // featureLayer.queryFeatures(query)
    //   .then((response) => {
    //     let feature = response.features[0];
    //     const deleteData = { deleteFeatures: [feature] };
    //     this.clickLayer.layer.applyEdits(deleteData).then((result) => {
    //       this.toast.success(this.translate.instant("delete-success"));
    //     }).catch((error) => {
    //       this.toast.error(error.message);
    //     });

    //   });
    const layerCode = $event.layer.code;
    const layerSubCode = $event.layer.subCode;
    const data = $event.data;
    this.mapService.deleteZoningFeatureFromLayer(layerCode, layerSubCode, data.id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("popup-info-modal-delete_success"));

        const layer = this.sortedListLayers.find(element => element.code === layerCode && element.subCode === layerSubCode);
        layer?.vectorImageLayer?.getSource()?.refresh();
        const shape = data.shape;
        if (!shape) return;

        const type = data.shape.type as DrawType;
        const coordinates = data.shape.coordinates;
        this.mapService.reloadTileByExtent(this._view, layer.tileLayer.getSource(), coordinates, type);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion popup create/editor

  //#region Popup Data

  openPopupUpdateFeature($event) {
    // this.selectedLayerToUpdate = $event.layer as LayerEditorModel;
    // let data = $event.data;
    // this._popupEditorComponent.open(this.selectedLayerToUpdate, data);
    // this._popupEditorComponent.inputShape = this.inputShapeEditor;
    // this._popup.close();


    this.selectedLayerToUpdate = $event.layer as LayerListModel;
    const data = $event.data;
    const size = $event.size;
    const coordinates = data.shape.coordinates;

    this._popupEditorComponent.open(this.selectedLayerToUpdate, data);
    // this._popup.close();

    const features = this._singleHighlightLayer?.getSource()?.getFeatures();
    if (!features?.length) return;

    const modifyFeature = features[0];
    const modifyFeatureId = modifyFeature.getId().toString();
    const layerCode = modifyFeatureId.split('.')?.length ? modifyFeatureId.split('.')[0] : undefined;
    const layer = this.listLayers.find(element => element.codeOnDb === layerCode);
    if (!layer) return;

    this.mapService.addFeature(this._singleHighlightModifyLayer?.getSource(), modifyFeature);
    this.mapService.modifyFeature(this._modifyLayer?.getSource(), modifyFeature, layer.iconUrl);

    this._modify = this.mapService.initModifyInteraction(this._modifyLayer);
    this._modify.on('modifyend', event => {
      const features = event.features?.getArray();
      const activeFeature = features?.length ? features[0] : undefined;
      if (!activeFeature) return;

      const geometry = activeFeature.getGeometry();
      const point = geometry as PointOL;
      const coordinates = point.getCoordinates();

      const shapeModel = new ShapeModel();
      shapeModel.coordinates = coordinates;
      shapeModel.type = 'Point';
      this._popupEditorComponent.inputShape = shapeModel;
      // this._popupEditorComponent?.setCoordinatesFeature(coordinates);
    });
    this._map.addInteraction(this._modify);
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
    const layer = this.sortedListLayers.find(element => element.tileLayer?.getVisible());
    if (this._layerlist.getSelectedLayers().length === 1) {
      this.openLayerForm(layer.code, layer.subCode);
    } else if (this._layerlist.getSelectedLayers().length === 0) {
      this.toast.warning(this.translate.instant("zoning-management-chose-no-layer"));
    } else {
      this.toast.warning(this.translate.instant("zoning-management-chose-many-layer"));
    }

    this._editorWidgetComponent.cancelContinueAdding();
  }

  closeZonningForm() {
    this.isShowChangeType = false;
  }
  //#endregion

  //#region popup data ward
  choseLocation($event) {
    this._popupDataWard.open($event);
    this._layerlist.close();
    this.showBtnLayerList = false;
  }

  closePopupWard() {
    // this.mapService.resetDraw();
    this.mapService.removeFeature(this._singleHighlightLayerFullResolution?.getSource());
  }
  onSelectLocation() {
    // this.mapService.drawPoint((coord, geometry) => {
    //   this.addingFeatureDistWardCoord = coord;
    //   this.mapService.spatialQueryGetWardDistrict(geometry, (e) => {
    //     this.addingFeatureDistWard = e;
    //     this._popupDataWard.onAddingFeature(this.addingFeatureDistWardCoord, this.addingFeatureDistWard);
    //   });
    // });

    this.abortAllEvent();
    const drawSource = this._drawCreateLayer.getSource();
    const shapeType = DrawType.Point;
    this._drawCreate = this.mapService.initDrawInteraction(drawSource, shapeType);
    this._map.addInteraction(this._drawCreate);

    this._drawCreate.on('drawend', event => {
      const geometry = event.feature.getGeometry();
      const point = geometry as PointOL;
      const coordinate = point.getCoordinates();

      const districtVectorImageSource = this._districtVectorImageLayer.getSource();
      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const districtProperties = this.mapService.getDistrictPropertiesFeature(districtVectorImageSource, coordinate);
      const wardProperties = this.mapService.getWardPropertiesFeature(wardVectorImageSource, coordinate);

      const result: MapClickedModel = {
        district: districtProperties,
        ward: wardProperties,
        shape: {
          type: shapeType,
          coordinates: coordinate
        },
      };

      // Kiểm tra ngoài tỉnh
      if (!districtProperties || !wardProperties) {
        result.error = "editor-widget-add_feature_error";
      }

      // Kiểm tra điểm/vùng trùng nhau
      const messageError = this.checkIntersectFeature(this.selectedLayerToEditor?.vectorImageLayer?.getSource(), shapeType, coordinate);
      if (messageError) {
        result.error = messageError;
      }

      this.addingFeatureDistWardCoord = result;
      this.addingFeatureDistWard = result;
      this._popupDataWard.onAddingFeature(coordinate, result);
      // this._editorWidgetComponent.onAddingFeature(result);

      this._map.removeInteraction(this._drawCreate);
    });
  }

  onActionDataWard($event) {
    this.showBtnLayerList = true;
    this.mapService.removeFeature(this._singleHighlightLayerFullResolution?.getSource());
    const maxResolution = this._singleHighlightLayerFullResolution.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    if ($event.type === "submit") {
      if (!$event.districtCode || !$event.wardCode) {
        this.toast.error(this.translate.instant("zoning-management-chose-no-district-ward"));
        return;
      }
      // this.mapService.resetDraw();
      this.abortAllEvent();
      this._popupDataWard.close();
      this.layerFormService.emitParentEvent({
        districtCode: (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) ? $event.districtCode : this.addingFeatureDistWard.district.code,
        wardCode: (!this.addingFeatureDistWard || this.addingFeatureDistWard === null) ? $event.wardCode : this.addingFeatureDistWard.ward.code,
        districtWardCoord: this.addingFeatureDistWardCoord,
        distWard: this.addingFeatureDistWard,
        isCall: true
      });
    } else if ($event.type === "changeWard") {
      // let query = this._wardFeatureLayer.createQuery();
      // query.returnGeometry = true;
      // query.outFields = ["*"];
      // query.where = "Code = " + $event.ward;
      // this._wardFeatureLayer.queryFeatures(query).then(function (response) {
      //   if (response.features.length > 0) {
      //     let returnData = response.features[0].attributes;
      //     const shape = new ShapeModel();
      //     shape.type = response.features[0].geometry.type;
      //     if (response.features[0].geometry.type == 'polygon') {
      //       shape.coordinates = response.features[0].geometry.rings[0];
      //     } else if (response.features[0].geometry.type == 'point') {
      //       shape.coordinates = [];
      //       shape.coordinates[0] = response.features[0].geometry.longitude;
      //       shape.coordinates[1] = response.features[0].geometry.latitude;
      //     }
      //     this.mapService.zoomToPolygon(shape, 13);
      //     this.mapService.highlightFeature(response.features[0].geometry);
      //     let district;
      //     for (let dis of District) {
      //       if (dis.code === returnData.DistrictCode) district = dis;
      //     }
      //     let cbResult = {
      //       district: district,
      //       ward: {
      //         name: returnData.Name,
      //         code: returnData.Code
      //       }
      //     }

      //   } else {
      //     let cbResult = {
      //       district: {
      //         name: "",
      //         code: "",
      //         type: ""
      //       },
      //       ward: {
      //         name: "",
      //         code: ""
      //       }
      //     }
      //   }
      // }.bind(this));

      const features = this._wardVectorImageLayer.getSource().getFeatures();
      const feature = features.find(element => element.getProperties()['Code'] === $event.ward);
      const extend = feature.getGeometry().getExtent();
      const coordinate = [(extend[0] + extend[2]) / 2, (extend[1] + extend[3]) / 2];

      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const wardProperties = this.mapService.getWardPropertiesFeature(wardVectorImageSource, coordinate);
      if (!this.addingFeatureDistWardCoord) {
        const result: MapClickedModel = {
          district: null,
          ward: wardProperties,
          shape: {
            type: DrawType.Point,
            coordinates: coordinate
          },
        };
  
        this.addingFeatureDistWardCoord = result;
        this.addingFeatureDistWard = result;
      } else {
        this.addingFeatureDistWardCoord['ward'] = wardProperties;
        this.addingFeatureDistWard['ward'] = wardProperties;
      }

      this.mapService.addFeature(this._singleHighlightLayerFullResolution?.getSource(), feature);
      this.mapService.goTo(this._view, coordinate, Math.ceil(zoom));
    } else if ($event.type === "changeDistrict") {
      // let query = this._wardFeatureLayer.createQuery();
      // query.returnGeometry = true;
      // query.outFields = ["*"];
      // query.where = "DistrictCode = " + $event.district;
      // this._wardFeatureLayer.queryFeatures(query).then(function (response) {
      //   if (response.features.length > 0) {
      //     const shape = new ShapeModel();
      //     shape.type = response.features[0].geometry.type;
      //     if (response.features[0].geometry.type == 'polygon') {
      //       shape.coordinates = response.features[0].geometry.rings[0];
      //     } else if (response.features[0].geometry.type == 'point') {
      //       shape.coordinates = [];
      //       shape.coordinates[0] = response.features[0].geometry.longitude;
      //       shape.coordinates[1] = response.features[0].geometry.latitude;
      //     }
      //     this.mapService.zoomToPolygon(shape, 11);
      //   }
      // }.bind(this));

      const features = this._districtVectorImageLayer.getSource().getFeatures();
      const feature = features.find(element => element.getProperties()['Code'] === $event.district);
      const extend = feature.getGeometry().getExtent();
      const coordinate = [(extend[0] + extend[2]) / 2, (extend[1] + extend[3]) / 2];

      const districtVectorImageSource = this._districtVectorImageLayer.getSource();
      const districtProperties = this.mapService.getDistrictPropertiesFeature(districtVectorImageSource, coordinate);
      if (!this.addingFeatureDistWardCoord) {
        const result: MapClickedModel = {
          district: districtProperties,
          ward: null,
          shape: {
            type: DrawType.Point,
            coordinates: coordinate
          },
        };
  
        this.addingFeatureDistWardCoord = result;
        this.addingFeatureDistWard = result;
      } else {
        this.addingFeatureDistWardCoord['district'] = districtProperties;
        this.addingFeatureDistWard['district'] = districtProperties;
      }

      this.mapService.addFeature(this._singleHighlightLayerFullResolution?.getSource(), feature);
      this.mapService.goTo(this._view, coordinate, Math.ceil(zoom));
    }

  }
  //#endregion

  // get planning by stage planning
  loadDataPlanningByStage(stage?: StageModel, layer?, parentCode?, service?) {
    let listPlanning = [];
    try {
      service.getList("", "", "", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (stage && stage.code !== "") {
            listPlanning = result.data.filter(item => item.stageCode === stage.code)
          }
          else listPlanning = result.data;
          const objSelectFeature = {
            type: "single",
            data: [layer],
            checked: true
          }
          // this.removeVisibleLayer(objSelectFeature.data[0]);
          let expression = parentCode + " = ''";
          if (listPlanning.length > 0) {
            expression = '';
            for (let planning of listPlanning) {
              expression = expression + ",'" + planning.code + "'";
            }
            expression = parentCode + " in (''" + expression + ")";
            // this.toggleLayer(objSelectFeature, expression);
          } else {
            this.toast.warning(this.translate.instant("zoning-management-feature-not-found"));
          }
          const layerModel = layer as LayerListModel;

          const tileSource = layerModel.tileLayer?.getSource();
          const vectorImageSource = layerModel.vectorImageLayer?.getSource();

          this.mapService.filterTileSource(tileSource, expression);
          this.mapService.filterVectorImageSource(vectorImageSource, layerModel.codeOnDb, expression);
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
  //#endregion

  //#region layer form
  openLayerForm(layerCode: string, layerSubCode: string) {
    if (!this.isShowTradeSector) {
      this._layerForm.open(layerCode, layerSubCode);
      this.isShowLayerForm = !this.isShowLayerForm;
      this.closeOtherWidgets("layerform");
    }
    else this._layerForm.close();
  }

  closeLayerForm() {
    this.isShowLayerForm = false;
  }
  //#endregion

  //#region Method

  private _abortDrawSearchEvent() {
    this.mapService.clearInteractionsByType(this._map, this._drawSearch);
    this._drawSearchLayer.getSource().clear();
    this._multiHighlightLayer.getSource().clear();
    this._searchWidgetComponent?.clearAttributesSearch();
  }

  private _abortDrawCreateEvent() {
    this.mapService.clearInteractionsByType(this._map, this._drawCreate);
    this._drawCreateLayer.getSource().clear();
    // this._editorWidgetComponent?.clearResultDrawCreate();
  }

  private _abortDrawUpdateEvent() {
    this.mapService.clearInteractionsByType(this._map, this._modify);
    this._modifyLayer.getSource().clear();
    this._singleHighlightModifyLayer.getSource().clear();
    this._popupEditorComponent?.close();
  }

  private _abortReviewImportFeatureEvent() {
    this._multiReviewImportFeatureLayer.getSource().clear();
  }

  private _abortDrawMeasureEvent(type: MeasureType = null) {
    if (type === MeasureType.Area || type === null) {
      this.mapService.removeFeature(this._measurePolygonLayer.getSource());
      this._map.removeInteraction(this._drawMeasurePolygon);
      this._map.removeInteraction(this._modifyMeasurePolygon);
      this._map.removeInteraction(this._snapMeasurePolygon);
      this._map.removeOverlay(this._overlayMeasurePolygon);
      this._drawMeasurePolygon = undefined;
      this._modifyMeasurePolygon = undefined;
      this._snapMeasurePolygon = undefined;
      this._overlayMeasurePolygon = undefined;
    }
    if (type === MeasureType.Distance || type === null) {
      this.mapService.removeFeature(this._measureLineLayer.getSource());
      this._map.removeInteraction(this._drawMeasureLine);
      this._map.removeInteraction(this._modifyMeasureLine);
      this._map.removeInteraction(this._snapMeasureLine);
      this._map.removeOverlay(this._overlayMeasureLine);
      this._drawMeasureLine = undefined;
      this._modifyMeasureLine = undefined;
      this._snapMeasureLine = undefined;
      this._overlayMeasurePolygon = undefined;
    }
    if (type === null) {
      this._addOnWidgetComponent.abortMeasurementWidget();
      this._addOnWidgetComponent.closeIntroInfoModal();
    }
  }

  private _abortAllEvent() {
    this._abortDrawSearchEvent();
    this._abortDrawCreateEvent();
    this._abortDrawUpdateEvent();
    this._abortDrawMeasureEvent();
    this._abortReviewImportFeatureEvent();
  }

  private _toggleDrawMeasureTool(type: MeasureType) {
    if (type !== MeasureType.Area && type !== MeasureType.Distance) return;

    const isActive = type === MeasureType.Area;
    this._measureLineLayer?.setOpacity(Number(!isActive));
    this._drawMeasureLine?.setActive(!isActive);
    this._modifyMeasureLine?.setActive(!isActive);
    this._snapMeasureLine?.setActive(!isActive);

    this._measurePolygonLayer?.setOpacity(Number(isActive));
    this._drawMeasurePolygon?.setActive(isActive);
    this._modifyMeasurePolygon?.setActive(isActive);
    this._snapMeasurePolygon?.setActive(isActive);
  }

  //#endregion
}
