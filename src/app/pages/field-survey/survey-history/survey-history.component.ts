import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { PopupDataComponent } from '../reused/popup-data/popup-data.component';
import { ToastrService } from 'ngx-toastr';
import { LayerListModel, ClickResultModel } from '@shared/models/layerlist.model';
import { AuthService } from '@core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { HistoryViewerComponent } from './history-viewer/history-viewer.component';
import { Image, Tile, VectorImage } from 'ol/layer';
import TileSource from 'ol/source/Tile';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Map, Feature, View, Overlay } from 'ol';
import { MapService } from '@app/core/map/services/map.service';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { LineString, Point, Polygon } from 'ol/geom';
import { Icon, Style } from 'ol/style';
import { DrawType } from '@app/core/map/enums/drawType';
import { PositionType } from '@app/core/map/enums/positionType';
import { Subscription } from 'rxjs';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { delay } from 'rxjs/operators';
import ImageSource from 'ol/source/Image';

@Component({
  selector: 'app-survey-history',
  templateUrl: './survey-history.component.html',
  styleUrls: ['./survey-history.component.scss']
})
export class SurveyHistoryComponent implements AfterViewInit {

  //#region Input, Output

  @ViewChild('map') private _mapElementRef?: ElementRef;
  @ViewChild('popup') private _popupElementRef?: ElementRef<HTMLElement>;
  @ViewChild('popupCloser') private _popupCloserElementRef?: ElementRef<HTMLElement>;
  @ViewChild('popupContent') private _popupContentElementRef?: ElementRef<HTMLElement>;
  @ViewChild(HistoryViewerComponent) private _historyViewerComponent: HistoryViewerComponent;
  @ViewChild(PopupDataComponent) private _popupDataComponent: PopupDataComponent;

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
  private _trackingPointLayer: VectorLayer<VectorSource>;
  private _trackingDataPopup: Overlay;

  //#endregion

  //#region Variable (Permission)
  
  private $toggleFooterSubjectEvent: Subscription;

  //#endregion

  //#region Variable (Layer)

  private _listLayers: LayerListModel[] = [];
  private _sortedListLayers: LayerListModel[] = [];
  private _selectedLayer: LayerListModel;

  //#endregion

  //#region Variable (General)

  // private $valueEmittedSubjectEvent: Subscription;
  // valueEmitter = new Subject<any>();
  // valueEmitted$ = this.valueEmitter.asObservable();

  //#endregion
  
  //#endregion

  //#region Constructor

  constructor(
    private _mapService: MapService,
    private _layerListService: LayerListService,
    private _toastService: ToastrService,
    private _authService: AuthService,
    private _pubSubService: PubSubService,
  ) {
    this.$toggleFooterSubjectEvent = this._pubSubService.onToggleFooterSubjectEvent.pipe(delay(500)).subscribe(data => {
      this.handleRerenderMapAfterResizeBrowser();
    });
  }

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
    this._registryPopupTrackingData();
  }

  ngOnDestroy() {
    this.$toggleFooterSubjectEvent.unsubscribe();
    // this.$valueEmittedSubjectEvent.unsubscribe();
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
      const coordinate = event.coordinate;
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

      const trackingFeature = features.find(feature => this._trackingPointLayer.getSource().hasFeature(feature) && feature.getGeometry().getType() === DrawType.Point);
      if (trackingFeature) {
        const content = this._popupContentElementRef.nativeElement;

        const properties = trackingFeature.getProperties();
        const positionType = properties['positionType'];
        const surveyor = properties['surveyor'];
        const shape = properties['shape'];
        const time = properties['time'];
        const speed = properties['speed'];

        const positionTypeTitle =
        positionType === PositionType.End ?
        '<p class="mb-1 text-danger"><strong>Điểm kết thúc khảo sát</strong></p>' :
        positionType === PositionType.Start ?
        '<p class="mb-1 text-danger"><strong>Điểm bắt đầu khảo sát</strong></p>' :
        '';
        const firstNameText = surveyor?.user?.firstName ?? '';
        const lastNameText = surveyor?.user?.lastName ?? '';
        const timeText = time ?? ''
        const speedText = speed ?? "Không xác định";
        const coordinateText = shape?.coordinates ?? '';

        content.innerHTML = 
        `<div style="font-family: Arial,sans-serif;">
          ${positionTypeTitle}
          <p class="mb-1"><strong>Tên:</strong> ${firstNameText} ${lastNameText}</p>
          <p class="mb-1"><strong>Ngày & giờ:</strong> ${timeText}</p>
          <p class="mb-1"><strong>Tốc độ:</strong> ${speedText}</p>
          <p class="mb-1"><strong>Tọa độ:</strong> ${coordinateText}</p>
        </div>`;

        this._trackingDataPopup.setPosition(coordinate);
        this._focusOnSingleFeature(trackingFeature);
        return;
      }
    });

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

  private _registryPopupTrackingData() {
    const container = this._popupElementRef.nativeElement;
    const closer = this._popupCloserElementRef.nativeElement;

    this._trackingDataPopup = new Overlay({
      element: container,
      autoPan: {
        animation: {
          duration: 250,
        },
      },
    });

    closer.addEventListener('click', () => {
      this._trackingDataPopup.setPosition(undefined);
      closer.blur();
      return false;
    });

    this._map.addOverlay(this._trackingDataPopup);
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

  handleSubmitShowTracking($event) {
    const listTrackingPoint = $event;
    if (!listTrackingPoint) return;

    const trackingPointSource = this._trackingPointLayer?.getSource();
    const closer = this._popupCloserElementRef.nativeElement;
    if (!trackingPointSource || !closer) return;

    trackingPointSource.clear();
    closer.click();

    const features: Feature[] = [];
    const coordinates: number[] = [];
    for (let index = 0; index < listTrackingPoint.length; index++) {
      const trackingPoint = listTrackingPoint[index];
      const coordinate = trackingPoint?.shape?.coordinates;
      if (!coordinate) continue;

      const point = new Point(coordinate);
      const feature = this._mapService.initFeature(point);
      if (index === 0) {
        feature.setStyle(StyleConstant.STYLE_TRACKING_SURVEY_END_POINT);
        feature.setProperties({ positionType: PositionType.End });
      } else if (index === listTrackingPoint.length - 1) {
        feature.setStyle(StyleConstant.STYLE_TRACKING_SURVEY_START_POINT);
        feature.setProperties({ positionType: PositionType.Start });
        this._focusOnSingleFeature(feature);
      }
      feature.setProperties({ ...trackingPoint });
      features.push(feature);
      coordinates.push(coordinate);
    }

    const multilineTrackingPoint = new LineString(coordinates);
    const multilineTrackingPointFeature = this._mapService.initFeature(multilineTrackingPoint);
    trackingPointSource.addFeatures(features);
    trackingPointSource.addFeature(multilineTrackingPointFeature);
  }

  //#endregion

  //#region Event (Popup)

  handleClosePopupData() {
    this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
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

    const placeId = data.id.value;
    const source = this._dataVectorImageLayer.getSource();
    const singleHighlightSource = this._singleHighlightLayer.getSource();
    if (!placeId || !source || !singleHighlightSource) return;

    const features = source.getFeatures();
    const feature = features.find(element => element.getProperties()['id'] === placeId);
    if (!feature) return;

    singleHighlightSource.addFeature(feature);
    this._getDetailSurveyPointByPlaceId(placeId, layer);
    this._focusOnSingleFeature(feature);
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
