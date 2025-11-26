import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Input,
} from '@angular/core';
import { ShapeModel } from '@shared/models/global.model';
import { Feature, Map, View } from 'ol';
import { VectorImage, Image } from 'ol/layer';
import VectorSource, { VectorSourceEvent } from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { MapService } from '@app/core/map/services/map.service';
import { LineString, Point, Polygon } from 'ol/geom';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { DrawType } from '@app/core/map/enums/drawType';
import ImageSource from 'ol/source/Image';
import { environment } from '@env/environment';
import Style from 'ol/style/Style';
import { Icon } from 'ol/style';

@Component({
  selector: 'enterprise-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class EnterpriseMapComponent implements AfterViewInit {
  //#region Input, Output

  @ViewChild('map') private _mapElementRef?: ElementRef;

  @Input()
  set shapeModel(value: ShapeModel) {
    this._shapeModel = value;
    const source = this._drawExistLayer?.getSource();
    if (!source) return;

    this._drawExistLayer.setStyle(
      value.type === DrawType.Point
        ? new Style({
            image: new Icon({
              src: value.iconUrl,
            }),
          })
        : StyleConstant.DEFAULT_DRAW_EXIST_LAYER_STYLE
    );

    source.once('clear', () => {
      if (!value) return;
      const geometry =
        value.type === DrawType.Point
          ? new Point(value.coordinates)
          : value.type === DrawType.Polygon
          ? new Polygon(value.coordinates)
          : new LineString(value.coordinates);

      source.once('addfeature', (event: VectorSourceEvent) => {
        const addedFeatureGeometry = event.feature.getGeometry();
        const coordinate =
          addedFeatureGeometry instanceof Point
            ? addedFeatureGeometry.getCoordinates()
            : addedFeatureGeometry instanceof Polygon
            ? addedFeatureGeometry.getExtent()
            : addedFeatureGeometry.getExtent();
        this._mapService.goTo(this._view, coordinate, this.DEFAULT_ZOOM);
      });

      const feature = new Feature(geometry);
      setTimeout(() => {
        source.addFeature(feature);
      }, 200);
    });

    source.clear();
  }

  //#endregion

  //#region Constant

  private readonly DEFAULT_ZOOM = !isNaN(Number(environment.DEFAULT_ZOOM))
    ? Number(environment.DEFAULT_ZOOM)
    : 10;

  //#endregion

  //#region Variable

  //#region Variable (Map)

  private _map: Map;
  private _view: View;
  private _wardTileLayer: Image<ImageSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _drawExistLayer: VectorLayer<VectorSource>;
  private _drawExistLayerSource = new VectorSource();

  //#endregion

  //#region Variable

  _shapeModel: ShapeModel;

  //#endregion

  //#endregion

  //#region Constructor

  constructor(private _mapService: MapService) {}

  //#endregion

  //#region Lifecycle Hook

  ngAfterViewInit(): void {
    this._registryView();
    this._registryMap();
    this._registryBaseLayer();
    this._registryFunctionLayer();
  }

  //#endregion

  //#region Map

  private _registryView() {
    this._view = this._mapService.initDefaultView();
  }

  private _registryMap() {
    this._map = this._mapService.initDefaultMap(
      this._mapElementRef,
      this._view
    );
  }

  private _registryBaseLayer() {
    this._mapService.getWMTS((WMTSCapabilities) => {
      this._wardTileLayer =
        this._mapService.initWardTileLayerByWMTSCapabilities(WMTSCapabilities);
      this._wardVectorImageLayer = this._mapService.initWardVectorImageLayer();
      this._map.addLayer(this._wardTileLayer);
      this._map.addLayer(this._wardVectorImageLayer);
    });
  }

  private _registryFunctionLayer() {
    this._drawExistLayer = this._mapService.initVectorLayer(
      this._drawExistLayerSource,
      this._shapeModel?.type === DrawType.Point
        ? new Style({
            image: new Icon({
              src: this._shapeModel.iconUrl,
            }),
          })
        : StyleConstant.DEFAULT_DRAW_EXIST_LAYER_STYLE
    );
    this._drawExistLayer.unset('maxResolution');

    const value = this._shapeModel;
    if (!value) return;
    const geometry =
      value.type === DrawType.Point
        ? new Point(value.coordinates)
        : value.type === DrawType.Polygon
        ? new Polygon(value.coordinates)
        : new LineString(value.coordinates);

    this._drawExistLayerSource.once(
      'addfeature',
      (event: VectorSourceEvent) => {
        const addedFeatureGeometry = event.feature.getGeometry();
        const coordinate =
          addedFeatureGeometry instanceof Point
            ? addedFeatureGeometry.getCoordinates()
            : addedFeatureGeometry instanceof Polygon
            ? addedFeatureGeometry.getExtent()
            : addedFeatureGeometry.getExtent();
        this._mapService.goTo(this._view, coordinate, this.DEFAULT_ZOOM);
      }
    );

    const feature = new Feature(geometry);
    this._drawExistLayerSource.addFeature(feature);

    this._map.addLayer(this._drawExistLayer);
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  private _zoomToFeature(shape: ShapeModel, layer: VectorLayer<VectorSource>) {
    if (!shape?.coordinates || !layer) return;

    const source = layer.getSource();
    if (!source) return;

    const geometry =
      shape.type === DrawType.Polygon
        ? new Polygon(shape.coordinates)
        : new Point(shape.coordinates);
    const feature = this._mapService.initFeature(geometry);
    if (!feature) return;

    source.addFeature(feature);

    if (geometry instanceof Point) {
      const maxResolution = layer.getMaxResolution();
      const zoom =
        this._view.getZoomForResolution(maxResolution) || this.DEFAULT_ZOOM;
      this._mapService.goTo(this._view, shape.coordinates, Math.ceil(zoom));
    }

    if (geometry instanceof Polygon) {
      const extent = geometry.getExtent();
      const center = this._mapService.getCenterCoordinateOfPolygon(geometry);
      const resolution = this._view.getResolutionForExtent(extent);
      const zoom = this._view.getZoomForResolution(resolution);
      this._mapService.goTo(this._view, center, Math.ceil(zoom) - 1);
    }
  }

  //#endregion
}
