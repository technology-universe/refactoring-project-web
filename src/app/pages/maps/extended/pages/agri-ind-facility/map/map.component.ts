import { Component, AfterViewInit, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { MapClickedModel, ShapeModel } from '@shared/models/global.model';
import { Map, View } from 'ol';
import { VectorImage, Tile, Image } from 'ol/layer';
import TileSource from 'ol/source/Tile';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Draw } from 'ol/interaction';
import { MapService } from '@app/core/map/services/map.service';
import { Point } from 'ol/geom';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { DrawType } from '@app/core/map/enums/drawType';
import ImageSource from 'ol/source/Image';

@Component({
  selector: 'map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapComponent implements AfterViewInit {
  
  //#region Input, Output
  
  @Output() onMapClick = new EventEmitter<MapClickedModel>();
  @ViewChild('map') private _mapElementRef?: ElementRef;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //#region Variable (Map)

  private _map: Map;
  private _view: View;
  private _districtTileLayer: Image<ImageSource>;
  private _wardTileLayer: Image<ImageSource>;
  private _districtVectorImageLayer: VectorImage<VectorSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _drawCreateLayer: VectorLayer<VectorSource>;
  private _drawExistLayer: VectorLayer<VectorSource>;
  private _drawCreate: Draw;

  //#endregion

  //#endregion

  //#region Constructor

  constructor(
    private mapService: MapService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngAfterViewInit(): void {
    this._registryView();
    this._registryMap();
    this._registryBaseLayer();
    this._registryFunctionLayer();
    this._registryFunctionLayerEvent();
    this._registryCreateDrawInteraction();
  }

  //#endregion

  //#region Map

  private _registryView() {
    this._view = this.mapService.initDefaultView();
  }

  private _registryMap() {
    this._map = this.mapService.initDefaultMap(this._mapElementRef, this._view);
  }

  private _registryBaseLayer() {
    this.mapService.getWMTS(WMTSCapabilities => {
      this._districtTileLayer = this.mapService.initDistrictTileLayerByWMTSCapabilities(WMTSCapabilities);
      this._wardTileLayer = this.mapService.initWardTileLayerByWMTSCapabilities(WMTSCapabilities);

      this._districtVectorImageLayer = this.mapService.initDistrictVectorImageLayer();
      this._wardVectorImageLayer = this.mapService.initWardVectorImageLayer();

      this._map.addLayer(this._districtTileLayer);
      this._map.addLayer(this._wardTileLayer);
      this._map.addLayer(this._districtVectorImageLayer);
      this._map.addLayer(this._wardVectorImageLayer);
    });
  }

  private _registryFunctionLayer() {
    this._drawCreateLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._drawExistLayer = this.mapService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_EXIST_LAYER_STYLE);

    this._drawCreateLayer.unset('maxResolution');
    this._drawExistLayer.unset('maxResolution');

    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawExistLayer);
  }

  private _registryFunctionLayerEvent() {
    const drawCreateSource = this._drawCreateLayer.getSource();
    drawCreateSource.on('addfeature', event => {
      const feature = event.feature;
      const geometry = feature.getGeometry();
      const point = geometry as Point;
      const coordinate = point.getCoordinates(); 
      const districtVectorImageSource = this._districtVectorImageLayer.getSource();
      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const districtProperties = this.mapService.getDistrictPropertiesFeature(districtVectorImageSource, coordinate);
      const wardProperties = this.mapService.getWardPropertiesFeature(wardVectorImageSource, coordinate);

      const result: MapClickedModel = {
        district: districtProperties,
        ward: wardProperties,
        shape: {
          type: DrawType.Point,
          coordinates: coordinate
        },
      };

      this.onMapClick.emit(result);
      
      // Hạn chế số lượng Feature tối đa của lớp drawCreateLayer là 1
      const features = drawCreateSource.getFeatures();
      if (features?.length > 1) {
        features.forEach(element => {
          if (element === feature) return;
          drawCreateSource.removeFeature(element);
        });
      }  
    });

    const drawExistSource = this._drawExistLayer.getSource();
    drawExistSource.on('addfeature', event => {
      const feature = event.feature;      
      // Hạn chế số lượng Feature tối đa của lớp drawExistLayer là 1
      const features = drawExistSource.getFeatures();
      if (features?.length > 1) {
        features.forEach(element => {
          if (element === feature) return;
          drawExistSource.removeFeature(element);
        });
      }  
    });
  }

  private _registryCreateDrawInteraction() {
    const drawSource = this._drawCreateLayer.getSource();
    const shapeType = DrawType.Point;
    this._drawCreate = this.mapService.initDrawInteraction(drawSource, shapeType);
    this._map.addInteraction(this._drawCreate);
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  showPoint(shape: ShapeModel) {
    this._zoomToFeature(shape, this._drawExistLayer);
  }

  private _zoomToFeature(shape: ShapeModel, layer: VectorLayer<VectorSource>) {
    if (!shape?.coordinates) return;

    const drawCreateSource = layer.getSource();
    if (!drawCreateSource) return;

    const point = new Point(shape.coordinates);
    const feature = this.mapService.initFeature(point);
    if (!feature) return;

    drawCreateSource.addFeature(feature);

    const maxResolution = layer.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    this.mapService.goTo(this._view, shape.coordinates, Math.ceil(zoom));
  }

  //#endregion
  
}