import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import {
  LayerListModel,
  LayerEditorModel,
  ClickResultModel,
} from '@shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { MapService } from '@app/core/map/services/map.service';
import { Feature } from 'ol';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { Point, Polygon } from 'ol/geom';
import { Icon, Style } from 'ol/style';
import { PopupComponent } from '@app/pages/data-sharing/popup/popup.component';
import { environment } from '@env/environment';
import { Tile, VectorImage } from 'ol/layer';
import ImageLayer from 'ol/layer/Image';
import ImageSource from 'ol/source/Image';
import TileSource from 'ol/source/Tile';

@Component({
  selector: 'data-sharing-maps-ol',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class MapComponent implements AfterViewInit {
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;
  @ViewChild(PopupComponent) _popup: PopupComponent;
  @Input() data: any;

  @Output() onClick = new EventEmitter<any>();

  _map: any;
  _view: any;
  _layerCode: string;
  _data: any = [];
  _layerUrl: string = '';
  _layerId: string = '';
  _layerData: LayerListModel;
  _crs_BDG: any;
  selectedLayersObjClass: LayerEditorModel[] = [];
  clickData: object = {};
  clickLayerName: string = '';

  //#region Variable

  //#region Variable (Map)

  // private _map: Map;
  // private _view: View;
  private _singleHighlightLayer: VectorLayer<VectorSource>;
  private _singleHighlightBaseLayer: VectorLayer<VectorSource>;
  private _wardTileLayer: ImageLayer<ImageSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _regionTileLayer: ImageLayer<ImageSource>;
  private _regionVectorImageLayer: VectorImage<VectorSource>;

  //#endregion

  //#region Variable (Layer)

  listLayers: LayerListModel[] = [];
  sortedListLayers: LayerListModel[] = [];

  //#endregion

  //#endregion

  constructor(
    private _authService: AuthService,
    private _mapService: MapService,
    private _layerListService: LayerListService,
    private _toastrService: ToastrService
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.registryView();
    this.registryMap();
    this.registryMapEvent();
    this.registryBaseLayer();
    this.getListLayer();
    this.registryFunctionLayer();
    this.registryFunctionLayerEvent();
  }

  //#region Map

  registryView() {
    this._view = this._mapService.initDefaultView();
  }

  registryMap() {
    this._map = this._mapService.initDefaultMap(this.mapElementRef, this._view);
  }

  registryBaseLayer() {
    // this._mapService.getWMTS((WMTSCapabilities) => {
    this._wardTileLayer =
      this._mapService.initWardTileLayerByWMTSCapabilities(undefined);
    this._wardVectorImageLayer = this._mapService.initWardVectorImageLayer();
    this._map.addLayer(this._wardTileLayer);
    this._map.addLayer(this._wardVectorImageLayer);

    this._regionTileLayer =
      this._mapService.initRegionTileLayerByWMTSCapabilities(undefined);
    this._regionVectorImageLayer =
      this._mapService.initRegionVectorImageLayer();
    this._map.addLayer(this._regionTileLayer);
    this._map.addLayer(this._regionVectorImageLayer);
    // });
  }

  registryMapEvent() {
    this._map.on('click', (event) => {
      const resolution = this._view.getResolution();
      const pixel = event.pixel;
      const featureLikes = this._map.getFeaturesAtPixel(pixel);
      const features = featureLikes as Feature[];
      if (!features?.length) return;

      for (const feature of features) {
        const dataId = feature.getProperties()['Id'];
        if (!dataId) continue;

        const layer = this.listLayers.find((element) => {
          const source = element.vectorImageLayer?.getSource();
          if (!source) return;

          const hasFeature = source.hasFeature(feature);
          return hasFeature;
        });

        if (!layer) continue;

        const maxResolution = layer.vectorImageLayer.getMaxResolution();
        if (resolution > maxResolution) continue;

        this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
        this._mapService.addFeature(
          this._singleHighlightLayer?.getSource(),
          feature
        );

        this.getDataSingleHighlightFeature(dataId, layer);
        this.onClick.emit(layer);

        break;
      }
    });
  }

  registryDataLayer() {
    if (!this.sortedListLayers) return;

    for (const item of this.sortedListLayers) {
      // const tileSource = this.mapService.initTileWMSSourceByCode(item.codeOnDb);
      // const tileLayer = this.mapService.initTileLayer(tileSource);

      const vectorSource = this._mapService.initVectorSourceByCode(
        item.codeOnDb
      );
      const vectorImageLayer = this._mapService.initVectorImageLayer(
        vectorSource,
        new Style({
          image: new Icon({
            src: item.iconUrl,
          }),
        })
      );
      vectorImageLayer.setOpacity(1);
      vectorSource.once('featuresloadend', (event) => {
        // tileLayer.setVisible(false);
        vectorImageLayer.setVisible(false);
        // vectorImageLayer.setMaxResolution(tileLayer.getMaxResolution());
      });

      const vectorImageByRegionLayer = this._mapService.initVectorImageLayer(
        new VectorSource(),
        new Style({
          image: new Icon({
            src: item.iconUrl,
          }),
        })
      );
      vectorImageByRegionLayer.setOpacity(1);

      // this._map.addLayer(tileLayer);
      this._map.addLayer(vectorImageLayer);
      this._map.addLayer(vectorImageByRegionLayer);

      // item.tileLayer = tileLayer;
      item.vectorImageLayer = vectorImageLayer;
      item['vectorImageByRegionLayer'] = vectorImageByRegionLayer;
    }
  }

  registryFunctionLayer() {
    this._singleHighlightLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE
    );
    this._singleHighlightBaseLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE
    );

    this._map.addLayer(this._singleHighlightLayer);
    this._map.addLayer(this._singleHighlightBaseLayer);
  }

  registryFunctionLayerEvent() {
    this._singleHighlightLayer.getSource().on('addfeature', (event) => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp singleHighlightLayer là 1
      const features = this._singleHighlightLayer.getSource().getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          this._singleHighlightLayer.getSource().removeFeature(element);
        });
      }
    });

    this._singleHighlightBaseLayer.getSource().on('addfeature', (event) => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp singleHighlightLayer là 1
      const features = this._singleHighlightBaseLayer.getSource().getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          this._singleHighlightBaseLayer.getSource().removeFeature(element);
        });
      }
    });
  }

  //#endregion

  //#region Event

  //#region Event (Map)

  handleZoomToFeature($event: LayerListModel) {
    const layerCode = $event?.code;
    const layer = this.sortedListLayers.find(
      (element) => element.code === layerCode
    );
    if (!layer) return;

    const source = layer.vectorImageLayer?.getSource();
    const singleHighlightSource = this._singleHighlightLayer.getSource();
    if (!source || !singleHighlightSource) return;

    // const maxResolution = this._singleHighlightLayer.getMaxResolution();
    // const zoom = this._view.getZoomForResolution(maxResolution);
    const zoom = environment.DEFAULT_ZOOM;
    const features = source.getFeatures();
    if (!features?.length) {
      this._mapService.goTo(this._view, this._view.getCenter(), zoom);
      return;
    }

    const feature = features[0];
    const geometry = feature.getGeometry();
    const coordinates = (geometry as Point | Polygon).getFirstCoordinate();
    this._mapService.goTo(this._view, coordinates, Math.ceil(zoom));
  }

  //#endregion

  //#region Event (List Layer Widget)

  handleToggleLayer($event: LayerListModel) {
    this.sortedListLayers.forEach((layer) => {
      const isVisible = layer.code === $event?.code;
      this._mapService.toggleLayer(this._map, layer.tileLayer, isVisible);
      this._mapService.toggleLayer(
        this._map,
        layer.vectorImageLayer,
        isVisible
      );
    });
  }

  handleToggleLayers(
    layers: LayerListModel[],
    selectedState: string = 'all',
    selectedBaseLayerId: string = ''
  ) {
    const selectedLayers = this.sortedListLayers.filter((layer) => {
      const isVisible = layers.some((l) => l.code === layer.code);
      this._mapService.toggleLayer(this._map, layer.tileLayer, isVisible);
      this._mapService.toggleLayer(
        this._map,
        layer.vectorImageLayer,
        isVisible
      );
      return isVisible;
    });
    if (selectedBaseLayerId) {
      const feature = this.selectBaseLayer(selectedState, selectedBaseLayerId);
      this.groupMarkerByRegion(selectedState, feature, selectedLayers);
    }
  }

  //#endregion

  //#endregion

  //#region Data

  getListLayer() {
    this._layerListService.getList('').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.listLayers = result.data as LayerListModel[];
          this.sortedListLayers = [...this.listLayers].sort((curr, prev) =>
            curr.shapeType < prev.shapeType
              ? 1
              : curr.shapeType > prev.shapeType
              ? -1
              : 0
          );
          this.registryDataLayer();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  getDataSingleHighlightFeature(dataId: string, layer: LayerListModel) {
    this._mapService
      .getFeatureOfLayerById(dataId, layer.code, layer.subCode)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            const data = result.data as ClickResultModel;
            if (data) {
              this._popup.open(layer.name, data, layer.code, layer.subCode);
            }
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Methods

  subscribe(data: LayerListModel) {
    this._layerData = data;
    this.selectedLayersObjClass = [
      {
        code: data.code,
        subCode: data.subCode,
        name: data.name,
      },
    ];

    this._popup.close();
    this.handleToggleLayer(this._layerData);
    this.handleZoomToFeature(this._layerData);
  }

  subscribeMultiple(selectedLayer: LayerListModel, layers: LayerListModel[]) {
    this._layerData = selectedLayer;
    this.selectedLayersObjClass = !selectedLayer
      ? []
      : [
          {
            code: selectedLayer.code,
            subCode: selectedLayer.subCode,
            name: selectedLayer.name,
          },
        ];

    this._popup.close();
    this.handleToggleLayers(layers);
    this.handleZoomToFeature(selectedLayer);
  }

  selectBaseLayer(mode: string, baseLayerId: string) {
    this._singleHighlightBaseLayer?.getSource()?.clear();
    if (!['ward', 'region'].includes(mode)) {
      this._mapService.goTo(this._view);
      return;
    }

    const layer =
      mode === 'ward'
        ? this._wardVectorImageLayer
        : this._regionVectorImageLayer;
    const features = layer.getSource().getFeatures();
    const feature = features.find(
      (f) => f.getProperties()?.['Id'] === baseLayerId
    );
    if (!feature) return;

    this._singleHighlightBaseLayer?.getSource()?.addFeature(feature);
    const geometry = feature.getGeometry();
    const coordinates = (geometry as Point | Polygon).getFirstCoordinate();
    this._mapService.goTo(
      this._view,
      coordinates,
      Math.ceil(environment.DEFAULT_ZOOM)
    );
    return feature;
  }

  closePopupData() {
    this._popup.isHiddenPopup = true;
    this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
  }

  groupMarkerByRegion(
    mode: string,
    feature: any,
    selectedLayers: LayerListModel[]
  ) {
    const layers = this.sortedListLayers.filter((layer) =>
      selectedLayers.some((selectedLayer) => selectedLayer.code === layer.code)
    );
    layers.forEach((layer) => {
      layer.vectorImageLayer?.setOpacity(Number(mode === 'all' || !feature));
      layer.vectorImageLayer?.setVisible(mode === 'all' || !feature);
      layer['vectorImageByRegionLayer']?.getSource()?.clear();

      if (!['ward', 'region'].includes(mode) || !feature) return;

      const features = this._mapService.getIntersectFeature(
        layer.vectorImageLayer?.getSource(),
        feature
      );
      layer['vectorImageByRegionLayer']?.getSource()?.addFeatures(features);
    });
  }

  //#endregion
}
