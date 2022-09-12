import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Input,
} from "@angular/core";
import { MapService } from "@core/map/services/map.service";
import { LayerListService } from "@core/services/layerlist/layerlist.service";
import { ApiReturnModel, ShapeModel } from "@shared/models/global.model";
import {
  LayerEditorModel,
  ClickResultModel,
  LayerListModel,
} from "@shared/models/layerlist.model";
import { ToastrService } from "ngx-toastr";
import MapImageLayer from "@arcgis/core/layers/MapImageLayer";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import { AuthService } from "@app/core/services/auth/auth.service";
import { TranslateService } from "@ngx-translate/core";
import { ActivatedRoute } from "@angular/router";
import { ObjClassModel } from "@app/shared/models/main.model";
import { SurveyPlanService } from "../../../shared/services/survey-plan.service";
import { SurveyPlanModel } from "../../../shared/models/survey-plan.model";
import { PopupDataSurveyComponent } from "./popup-data/popup-data.component";
import { surveyActiveTab } from "@app/pages/field-survey/shared/enums/feature-status.enum";
import { SelectionWidgetComponent } from "./selection-widget/selection-widget.component";
import { Tile, VectorImage } from 'ol/layer';
import TileSource from 'ol/source/Tile';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Map, Feature, View, Overlay } from 'ol';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import * as StyleConstant from '@app/core/map-ol/constants/style.const';
import { LineString, Point, Polygon } from 'ol/geom';
import { Icon, Style } from 'ol/style';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { PositionType } from '@app/core/map-ol/enums/positionType';
import { PopupDataComponent } from '@app/pages/field-survey/reused/popup-data/popup-data.component';

@Component({
  selector: "survey-plan-maps",
  templateUrl: "./map.component.html",
  styleUrls: ["./map.component.scss"],
})
export class MapComponent implements AfterViewInit {
  @ViewChild("map", { static: false })
  mapElementRef?: ElementRef;
  @ViewChild(SelectionWidgetComponent) _selectionWidget: SelectionWidgetComponent;
  @ViewChild(PopupDataSurveyComponent) _popup;
  @Input() data: any;

  _map: any;
  _view: any;
  _layerCode: string;
  _data: any = [];
  _layerUrl: string = "";
  _layerId: string = "";
  _crs_BDG: any;
  _basemapImage: MapImageLayer;

  selectedFeatureLayer: FeatureLayer;
  selectedLayersObjClass: LayerEditorModel[] = [];
  clickData: object = {};
  clickLayerName: string = "";

  //survey
  surveyId: string = "";
  selectedSurvey: SurveyPlanModel = new SurveyPlanModel();
  selectedLayer: ObjClassModel = new ObjClassModel();

  loadData(id: string) {
    this.planService.readSurvey(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedSurvey = result.data;
          this.selectedLayer = this.selectedSurvey.objClass;
          this.loadMapData();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getClickData(e) {
    this.mapService
      .getDataOnMapClick(e.Id, this.selectedLayersObjClass)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ClickResultModel;
            if (data.data) {
              this.clickData = data.data;
              this.clickLayerName = data.objClass.name;
              this._popup.open(
                this.clickLayerName,
                this.clickData,
                data.objClass.code,
                data.objClass.subCode
              );
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  loadMapData() {
    if (this.selectedFeatureLayer)
      this._map.remove(this.selectedFeatureLayer);
    // this._popup.close();
    if (this.selectedLayer.layerUrl) {
      this.selectedFeatureLayer = this.mapService.initFeatureLayer(
        this.selectedLayer.layerUrl
      );
      this._map.add(this.selectedFeatureLayer);
      //zoom to layer
      // let query = this.selectedFeatureLayer.createQuery();
      // query.where = "1=1";
      // query.outSpatialReference = this._view.spatialReference;
      // this.selectedFeatureLayer.queryFeatures(query).then(function(response){
      //   this._view.goTo(response.features, {
      //     zoom: 13
      //   }).then(() => {
      //     let zoom = this._view.zoom;
      //     if (zoom < 13) this._view.zoom = 13
      //   });
      // }.bind(this));
    }
  }

  closePopupData() {
    this.mapService.removeHighlightFeature();
  }

  onSelectionWidgetRowClick($event: any) {
    let data = $event.data;
    let layer = $event.layer as LayerListModel;
    let activeTab = $event.activeTab;
    if (activeTab === surveyActiveTab.CURRENT_DATA) {
      this.getFeatureDataOfLayer(data.id.value, layer);
    } else {
      this.getSurveyPlaceData(data.id.value, layer);
    }
    if (data.shape) {
      let shape = data.shape.value as ShapeModel;
      if (shape.type === "Point"){
        this.mapService.zoomToPoint(shape, 17);
      } else if (shape.type === "Polygon") {
        this.mapService.zoomToPolygon(shape, 15);
      }
    } else {
      this.toast.warning(this.translate.instant("search-widget-coordinates_not_sharing"));
    }
  }

  getSurveyPlaceData(id: string, layer: LayerListModel) {
    this.planService.getSurveyPlaceById(id).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data as ClickResultModel;
        if (data) {
          this.clickData = data;
          this.clickLayerName = layer.name;
          this.openPopupDataAndHighlight(this.clickLayerName, layer.code, layer.subCode, this.clickData)
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getFeatureDataOfLayer(featureId: string, layer: LayerListModel){
    this.mapService.getFeatureOfLayerById(featureId, layer.code, layer.subCode).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data as ClickResultModel;
        if (data) {
          this.clickData = data;
          this.clickLayerName = layer.name;
          this.openPopupDataAndHighlight(this.clickLayerName, layer.code, layer.subCode, this.clickData)
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  openPopupDataAndHighlight(
    layerName: string,
    layerCode: string,
    layerSubCode: string,
    data: any
  ) {
    data["survey"] = this.selectedSurvey;
    this._popup.open(layerName, data, layerCode, layerSubCode);
    this.mapService.highlightFeatureByShape(data.shape);
  }

  onReloadAfterSubmitPopup($event) {
    let tabId = $event.value;
    if (tabId === surveyActiveTab.SURVEY_DATA) {
      this._selectionWidget.selectSurveyDataTab();
    }
    this._popup.close();
  }

  onChangeTabTable($event) {
    this._popup.close();
  }
  //#region Input, Output

  @ViewChild('map') private _mapElementRef?: ElementRef;
  @ViewChild(PopupDataSurveyComponent) private _popupDataComponent: PopupDataSurveyComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //#region Variable (Map)

  // private _map: Map;
  // private _view: View;
  private _districtTileLayer: Tile<TileSource>;
  private _districtVectorImageLayer: VectorImage<VectorSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _dataVectorImageLayer: VectorLayer<VectorSource>;
  private _singleHighlightLayer: VectorLayer<VectorSource>;
  private _trackingPointLayer: VectorLayer<VectorSource>;

  //#endregion

  //#region Variable (Layer)

  private _listLayers: LayerListModel[] = [];
  private _sortedListLayers: LayerListModel[] = [];
  private _selectedLayer: LayerListModel;

  //#endregion

  //#endregion

  //#region Constructor

  constructor(
    private _mapService: MapOLService,
    private _layerListService: LayerListService,
    private _toastService: ToastrService,
    private _authService: AuthService,
    public authService: AuthService,
    readonly mapService: MapService,
    public layerListService: LayerListService,
    private toast: ToastrService,
    public translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private planService: SurveyPlanService
  ) { 
    this.activatedRoute.params.subscribe((params) => {
      this.surveyId = params.id;
    });}

  //#endregion

  //#region Lifecycle Hook

  ngAfterViewInit(): void {
    this._registryView();
    this._registryMap();
    this._registryMapEvent();
    this._registryBaseLayer();
    this._getListLayer();
    this._registryFunctionLayer();
    this._registryFunctionLayerEvent();
    this.loadData(this.surveyId);
  }

  //#endregion

  //#region Map

  private _registryView() {
    this._view = this._mapService.initDefaultView();
  }

  private _registryMap() {
    this._map = this._mapService.initDefaultMap(this._mapElementRef, this._view);
  }

  private _registryMapEvent() {
    this._map.on('click', event => {
      const pixel = event.pixel;
      const featureLikes = this._map.getFeaturesAtPixel(pixel);
      const features = featureLikes as Feature[];
      if (!features?.length) return;

      const dataFeature = features.find(feature => this._dataVectorImageLayer.getSource().hasFeature(feature));
      if (dataFeature) {
        const placeId = dataFeature.getProperties()['id'];
        const singleHighlightSource = this._singleHighlightLayer.getSource();
        if (!placeId || !singleHighlightSource || !this._selectedLayer) return;

        singleHighlightSource.addFeature(dataFeature);
        this._getDetailSurveyPointByPlaceId(placeId, this._selectedLayer);
        this._focusOnSingleFeature(dataFeature);
        return;
      }
    });
  }

  private _registryBaseLayer() {
    const WMTSCapabilities = this._mapService.getWMTSCapabilities();
    this._districtTileLayer = this._mapService.initDistrictTileLayerByWMTSCapabilities(WMTSCapabilities);

    this._districtVectorImageLayer = this._mapService.initDistrictVectorImageLayer();
    this._wardVectorImageLayer = this._mapService.initWardVectorImageLayer();

    this._map.addLayer(this._districtTileLayer);
    this._map.addLayer(this._districtVectorImageLayer);
    this._map.addLayer(this._wardVectorImageLayer);
  }

  private _registryFunctionLayer() {
    this._dataVectorImageLayer = this._mapService.initVectorLayer(new VectorSource());
    this._trackingPointLayer = this._mapService.initVectorLayer(new VectorSource(), StyleConstant.STYLE_TRACKING_SURVEY);
    this._singleHighlightLayer = this._mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE);

    this._map.addLayer(this._dataVectorImageLayer);
    this._map.addLayer(this._trackingPointLayer);
    this._map.addLayer(this._singleHighlightLayer);
  }

  private _registryFunctionLayerEvent() {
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
  }

  //#endregion

  //#region Event

  //#region Event (History Viewer Widget)

  handleSelectLayer($event) {
    this._selectedLayer = $event as LayerListModel;
  }

  handleSubmitSearch($event) {
    const data = $event;
    const dataVectorImageSource = this._dataVectorImageLayer?.getSource();
    if (!data || !this._selectedLayer || !dataVectorImageSource) return;

    const features: Feature[] = [];
    const style = new Style({
      image: new Icon({
        src: this._selectedLayer?.iconUrl,
        scale: 0.08,
      }),
    });
    dataVectorImageSource.clear();
    this._dataVectorImageLayer.setStyle(style);

    data.forEach(element => {
      const coordinate = element?.shape?.coordinates;
      if (!coordinate) return;
      const geometry = element?.shape?.type === DrawType.Point ? new Point(coordinate) : new Polygon(coordinate);
      const feature = this._mapService.initFeature(geometry);
      feature.setProperties({ ...element });
      features.push(feature);
    });

    dataVectorImageSource.addFeatures(features);
  }

  handleChangeTabTable($event) {
    this._popupDataComponent.close();
  }

  //#endregion

  //#region Event (Popup)

  handleReloadAfterSubmitPopup($event) {
    const tabId = $event.value;
    if (tabId === surveyActiveTab.SURVEY_DATA) {
      this._selectionWidget.selectSurveyDataTab();
    }
    this._popupDataComponent.close();
  }

  handleClosePopupData() {
    this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
  }

  //#endregion

  //#region Event (Map)

  handleZoomToFeature($event) {
    const data = $event.data;
    const layer = $event.layer as LayerListModel;
    const activeTab = $event.activeTab;
    if (!data || !layer) return;

    if (activeTab === surveyActiveTab.CURRENT_DATA) {
      this.getFeatureDataOfLayer(data.id.value, layer);
    } else {
      this.getSurveyPlaceData(data.id.value, layer);
    }

    const placeId = data.id.value;
    const source = this._dataVectorImageLayer.getSource();
    const singleHighlightSource = this._singleHighlightLayer.getSource();
    if (!placeId || !source || !singleHighlightSource) return;

    if (data.shape) {
      const shape = data.shape.value as ShapeModel;
      const geometry = shape.type === DrawType.Point ? new Point(shape.coordinates) : new Polygon(shape.coordinates);
      const feature = this._mapService.initFeature(geometry);
      singleHighlightSource.addFeature(feature);
      this._getDetailSurveyPointByPlaceId(placeId, layer);
      this._focusOnSingleFeature(feature);
    } else {
      this.toast.warning(this.translate.instant("search-widget-coordinates_not_sharing"));
    }
  }

  //#endregion

  //#endregion

  //#region Data

  private _getListLayer() {
    this._layerListService.getList("").subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._listLayers = result.data as LayerListModel[];
        this._sortedListLayers = [...this._listLayers].sort((curr, prev) => curr.shapeType < prev.shapeType ? 1 : curr.shapeType > prev.shapeType ? -1 : 0);
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _getDetailSurveyPointByPlaceId(placeId: string, layer: LayerListModel) {
    this._layerListService.getDetailSurveyPointByPlaceId(placeId).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data as ClickResultModel;
          if (data) {
            this._popupDataComponent.open(this._selectedLayer.name, data, this._selectedLayer.code, this._selectedLayer.subCode);
          }
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  private _focusOnSingleFeature(feature: Feature) {
    if (!feature) return;

    const geometry = feature.getGeometry();
    const extent = geometry.getExtent();
    const coordinate = this._mapService.getCenterCoordinate(extent);
    const maxResolution = this._singleHighlightLayer.getMaxResolution();
    const currentZoom = this._view.getZoom();
    const zoom = this._view.getZoomForResolution(maxResolution);
    this._mapService.goTo(this._view, coordinate, Math.ceil(currentZoom > zoom ? currentZoom : zoom));
  }

  //#endregion

}
