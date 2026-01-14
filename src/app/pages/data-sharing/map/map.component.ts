import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Input,
} from '@angular/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import {
  LayerListModel,
  LayerEditorModel,
  ClickResultModel,
} from '@shared/models/layerlist.model';
import { PopupComponent } from '../popup/popup.component';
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

@Component({
  selector: 'data-sharing-maps-ol',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class MapComponent implements AfterViewInit {
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;
  @ViewChild(PopupComponent) _popup;
  @Input() data: any;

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

  //#endregion

  //#region Variable (Layer)

  listLayers: LayerListModel[] = [];
  sortedListLayers: LayerListModel[] = [];

  //#endregion

  //#endregion

  constructor(
    public authService: AuthService,
    readonly mapService: MapService,
    public layerListService: LayerListService,
    private toast: ToastrService,
    public translate: TranslateService
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.registryView();
    this.registryMap();
    this.registryMapEvent();
    this.getListLayer();
    this.registryFunctionLayer();
    this.registryFunctionLayerEvent();
  }

  //#region Map

  registryView() {
    this._view = this.mapService.initDefaultView();
  }

  registryMap() {
    this._map = this.mapService.initDefaultMap(this.mapElementRef, this._view);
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

        this.mapService.removeFeature(this._singleHighlightLayer?.getSource());
        this.mapService.addFeature(
          this._singleHighlightLayer?.getSource(),
          feature
        );

        this.getDataSingleHighlightFeature(dataId, layer);

        break;
      }
    });
  }

  registryDataLayer() {
    if (!this.sortedListLayers) return;

    for (const item of this.sortedListLayers) {
      // const tileSource = this.mapService.initTileWMSSourceByCode(item.codeOnDb);
      // const tileLayer = this.mapService.initTileLayer(tileSource);

      const vectorSource = this.mapService.initVectorSourceByCode(
        item.codeOnDb
      );
      const vectorImageLayer = this.mapService.initVectorImageLayer(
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

      // this._map.addLayer(tileLayer);
      this._map.addLayer(vectorImageLayer);

      // item.tileLayer = tileLayer;
      item.vectorImageLayer = vectorImageLayer;
    }
  }

  registryFunctionLayer() {
    this._singleHighlightLayer = this.mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE
    );

    this._map.addLayer(this._singleHighlightLayer);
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
  }

  //#endregion

  //#region Event

  //#region Event (Map)

  handleZoomToFeature($event) {
    const layerCode = $event.code;
    const layer = this.sortedListLayers.find(
      (element) => element.code === layerCode
    );
    if (!layer) return;

    const source = layer.vectorImageLayer.getSource();
    const singleHighlightSource = this._singleHighlightLayer.getSource();
    if (!source || !singleHighlightSource) return;

    const maxResolution = this._singleHighlightLayer.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    const features = source.getFeatures();
    if (!features?.length) {
      this.mapService.goTo(this._view, this._view.getCenter(), zoom);
      return;
    }

    const feature = features[0];
    const geometry = feature.getGeometry();
    const coordinates = (geometry as Point | Polygon).getFirstCoordinate();
    this.mapService.goTo(this._view, coordinates, Math.ceil(zoom));
  }

  //#endregion

  //#region Event (List Layer Widget)

  handleToggleLayer($event) {
    this.sortedListLayers.forEach((layer) => {
      const isVisible = layer.code === $event?.code;
      this.mapService.toggleLayer(this._map, layer.tileLayer, isVisible);
      this.mapService.toggleLayer(this._map, layer.vectorImageLayer, isVisible);
    });
  }

  //#endregion

  //#endregion

  //#region Data

  getListLayer() {
    this.layerListService.getList('').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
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
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getDataSingleHighlightFeature(dataId: string, layer: LayerListModel) {
    this.mapService
      .getFeatureOfLayerById(dataId, layer.code, layer.subCode)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ClickResultModel;
            if (data) {
              this._popup.open(layer.name, data, layer.code, layer.subCode);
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

  //#endregion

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

  closePopupData() {
    this.mapService.removeFeature(this._singleHighlightLayer?.getSource());
  }
}
