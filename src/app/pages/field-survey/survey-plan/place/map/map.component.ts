import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
} from "@angular/core";
import { LayerListService } from "@core/services/layerlist/layerlist.service";
import { ApiReturnModel, ShapeModel } from "@shared/models/global.model";
import {
  ClickResultModel,
  LayerListModel,
} from "@shared/models/layerlist.model";
import { ToastrService } from "ngx-toastr";
import { AuthService } from "@app/core/services/auth/auth.service";
import { TranslateService } from "@ngx-translate/core";
import { ActivatedRoute } from "@angular/router";
import { SurveyPlanService } from "../../../shared/services/survey-plan.service";
import { SurveyPlanModel } from "../../../shared/models/survey-plan.model";
import { PopupDataSurveyComponent } from "./popup-data/popup-data.component";
import { surveyActiveTab } from "@app/pages/field-survey/shared/enums/feature-status.enum";
import { SelectionWidgetComponent } from "./selection-widget/selection-widget.component";
import { Image, Tile, VectorImage } from 'ol/layer';
import TileSource from 'ol/source/Tile';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Map, Feature, View } from 'ol';
import { MapService } from '@app/core/map/services/map.service';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { Point, Polygon } from 'ol/geom';
import { Icon, Style } from 'ol/style';
import { DrawType } from '@app/core/map/enums/drawType';
import ImageSource from 'ol/source/Image';

@Component({
  selector: "survey-plan-maps",
  templateUrl: "./map.component.html",
  styleUrls: ["./map.component.scss"],
})
export class MapComponent implements AfterViewInit {

  //#region Input, Output

  @ViewChild('map') private _mapElementRef?: ElementRef;
  @ViewChild(SelectionWidgetComponent) private _selectionWidget: SelectionWidgetComponent;
  @ViewChild(PopupDataSurveyComponent) private _popupDataComponent: PopupDataSurveyComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //#region Variable (Map)

  private _map: Map;
  private _view: View;
  private _districtTileLayer: Image<ImageSource>;
  private _districtVectorImageLayer: VectorImage<VectorSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _dataVectorImageLayer: VectorLayer<VectorSource>;
  private _singleHighlightLayer: VectorLayer<VectorSource>;

  //#endregion

  //#region Variable (Layer)

  private _selectedLayer: LayerListModel;
  private _surveyId: string = "";
  private _selectedSurvey: SurveyPlanModel = new SurveyPlanModel();

  //#endregion

  //#region Variable (Widget)

  //#endregion

  private _tabType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _mapService: MapService,
    private _layerListService: LayerListService,
    private _toastService: ToastrService,
    private _authService: AuthService,
    private _translateService: TranslateService,
    private _activatedRoute: ActivatedRoute,
    private _planService: SurveyPlanService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this._surveyId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngAfterViewInit(): void {
    this._registryView();
    this._registryMap();
    this._registryMapEvent();
    this._registryBaseLayer();
    this._registryFunctionLayer();
    this._registryFunctionLayerEvent();
    this._loadData(this._surveyId);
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

        singleHighlightSource.clear();
        singleHighlightSource.addFeature(dataFeature);

        if (this._tabType === surveyActiveTab.CURRENT_DATA) {
          this._getFeatureDataOfLayer(placeId, this._selectedLayer);
        } else {
          this._getSurveyPlaceData(placeId, this._selectedLayer);
        }
        return;
      }
    });
  }

  private _registryBaseLayer() {
    this._mapService.getWMTS(WMTSCapabilities => {
      this._districtTileLayer = this._mapService.initDistrictTileLayerByWMTSCapabilities(WMTSCapabilities);

      this._districtVectorImageLayer = this._mapService.initDistrictVectorImageLayer();
      this._wardVectorImageLayer = this._mapService.initWardVectorImageLayer();

      this._map.addLayer(this._districtTileLayer);
      this._map.addLayer(this._districtVectorImageLayer);
      this._map.addLayer(this._wardVectorImageLayer);
    });
  }

  private _registryFunctionLayer() {
    this._dataVectorImageLayer = this._mapService.initVectorLayer(new VectorSource());
    this._singleHighlightLayer = this._mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE);

    this._map.addLayer(this._dataVectorImageLayer);
    this._map.addLayer(this._singleHighlightLayer);
  }

  private _registryFunctionLayerEvent() {
    this._dataVectorImageLayer.getSource().on('addfeature', event => {
      // Xóa highlight marker khi có sự thay đổi lớp dữ liệu
      this._singleHighlightLayer?.getSource()?.clear();
      // Đóng popup khi có sự thay đổi lớp dữ liệu
      this._popupDataComponent?.close();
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
    this._tabType = $event.nextId;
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
    this._tabType = $event.activeTab;
    if (!data || !layer) return;

    if (this._tabType === surveyActiveTab.CURRENT_DATA) {
      this._getFeatureDataOfLayer(data.id.value, layer);
    } else {
      this._getSurveyPlaceData(data.id.value, layer);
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
      this._focusOnSingleFeature(feature);
    } else {
      this._toastService.warning(this._translateService.instant("search-widget-coordinates_not_sharing"));
    }
  }

  //#endregion

  //#endregion

  //#region Data

  private _loadData(id: string) {
    this._planService.readSurvey(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._selectedSurvey = result.data;
          // this.selectedLayer = this.selectedSurvey.objClass;
          this._loadObjClass(this._selectedSurvey.objClass.code, this._selectedSurvey.objClass.subCode);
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

  private _loadObjClass(code: string, subCode: string) {
    this._layerListService.getObjClassByCodeAndSubCode(code, subCode).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._selectedLayer = result.data[0] as LayerListModel;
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

  private _getSurveyPlaceData(id: string, layer: LayerListModel) {
    this._planService.getSurveyPlaceById(id).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data as ClickResultModel;
        if (data) {
          data["survey"] = this._selectedSurvey;
          this._popupDataComponent.open(layer.name, data, layer.code, layer.subCode);
        }
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _getFeatureDataOfLayer(featureId: string, layer: LayerListModel) {
    this._mapService.getFeatureOfLayerById(featureId, layer.code, layer.subCode).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data as ClickResultModel;
        if (data) {
          data["survey"] = this._selectedSurvey;
          this._popupDataComponent.open(layer.name, data, layer.code, layer.subCode);
        }
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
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
