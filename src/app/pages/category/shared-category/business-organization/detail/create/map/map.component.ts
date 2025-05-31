import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { ShapeModel } from '@shared/models/global.model';
import { Map, View } from 'ol';
import { VectorImage, Image } from 'ol/layer';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Draw } from 'ol/interaction';
import { MapService } from '@app/core/map/services/map.service';
import { Point } from 'ol/geom';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { DrawType } from '@app/core/map/enums/drawType';
import { ChildTableModel } from '@app/shared/models/layerlist.model';
import { ShapeModel as DocumentShapeModel } from '@app/pages/major-handling/shared/models/document.model';
import ImageSource from 'ol/source/Image';

@Component({
  selector: 'base-ent-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class MapComponent implements AfterViewInit {
  //#region Input, Output

  @ViewChild('map') private _mapElementRef?: ElementRef;

  @Input() existShape: ShapeModel;
  @Input() linkData: ChildTableModel;
  @Input() isDetail: boolean;
  @Input() bbox: any;
  @Input() provinceId: string;

  @Input()
  get coord(): any {
    return this._coord;
  }
  set coord(value: any) {
    if (value != null) {
      const shape = new ShapeModel();
      shape.coordinates = value;
      shape.type = DrawType.Point;
      this._zoomToFeature(shape, this._drawExistLayer);
    }
  }

  @Input()
  get isEdit(): any {
    return this._isEditing;
  }
  set isEdit(data) {
    this._isEditing = data;
    if (!data) this._abortCreateDrawInteraction();
    else this._registryCreateDrawInteraction();
  }

  @Input() set fillingInputShape(value: ShapeModel) {
    this._zoomToFeature(value, this._drawCreateLayer);
  }

  @Output() onMapClicked = new EventEmitter<DocumentShapeModel>();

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
  private _drawCreateLayer: VectorLayer<VectorSource>;
  private _drawExistLayer: VectorLayer<VectorSource>;
  private _drawCreate: Draw;

  //#endregion

  //#region Variable (Layer)

  private _coord = null;
  private _isEditing: boolean = false;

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
    this._registryFunctionLayerEvent();
    this._zoomToFeature(this.existShape, this._drawExistLayer);
    if (!this.isEdit) this._registryCreateDrawInteraction();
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
      this._districtTileLayer =
        this._mapService.initDistrictTileLayerByWMTSCapabilities(
          WMTSCapabilities,
          this.provinceId,
          this.bbox
        );

      this._districtVectorImageLayer =
        this._mapService.initDistrictVectorImageLayer(this.bbox);
      this._wardVectorImageLayer = this._mapService.initWardVectorImageLayer(
        this.bbox
      );

      this._map.addLayer(this._districtTileLayer);
      this._map.addLayer(this._districtVectorImageLayer);
      this._map.addLayer(this._wardVectorImageLayer);
    });
  }

  private _registryFunctionLayer() {
    this._drawCreateLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_LAYER_STYLE
    );
    this._drawExistLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_EXIST_LAYER_STYLE
    );

    this._drawCreateLayer.unset('maxResolution');
    this._drawExistLayer.unset('maxResolution');

    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawExistLayer);
  }

  private _registryFunctionLayerEvent() {
    const drawCreateSource = this._drawCreateLayer?.getSource();
    drawCreateSource?.on('addfeature', (event) => {
      const feature = event.feature;
      const geometry = feature.getGeometry();
      const point = geometry as Point;
      const coordinate = point.getCoordinates();
      const districtVectorImageSource =
        this._districtVectorImageLayer.getSource();
      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const districtProperties = this._mapService.getDistrictPropertiesFeature(
        districtVectorImageSource,
        coordinate
      );
      const wardProperties = this._mapService.getWardPropertiesFeature(
        wardVectorImageSource,
        coordinate
      );

      const result: DocumentShapeModel = {
        distWard: {
          district: districtProperties,
          ward: wardProperties,
        },
        coord: coordinate,
        type: DrawType.Point,
      };

      this.onMapClicked.emit(result);

      // Hạn chế số lượng Feature tối đa của lớp drawCreateLayer là 1
      const features = drawCreateSource.getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          drawCreateSource.removeFeature(element);
        });
      }
    });

    const drawExistSource = this._drawExistLayer.getSource();
    drawExistSource.on('addfeature', (event) => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp drawExistLayer là 1
      const features = drawExistSource.getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          drawExistSource.removeFeature(element);
        });
      }
    });
  }

  private _registryCreateDrawInteraction() {
    const drawSource = this._drawCreateLayer?.getSource();
    if (!drawSource) return;
    const shapeType = DrawType.Point;
    this._drawCreate = this._mapService.initDrawInteraction(
      drawSource,
      shapeType
    );
    this._map.addInteraction(this._drawCreate);
  }

  private _abortCreateDrawInteraction() {
    this._drawCreateLayer?.getSource()?.clear();
    if (this._drawCreate) this._map.removeInteraction(this._drawCreate);
    this._drawCreate = undefined;
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  private _zoomToFeature(shape: ShapeModel, layer: VectorLayer<VectorSource>) {
    if (!shape?.coordinates || !layer) return;

    const drawCreateSource = layer.getSource();
    if (!drawCreateSource) return;

    const point = new Point(shape.coordinates);
    const feature = this._mapService.initFeature(point);
    if (!feature) return;

    drawCreateSource.addFeature(feature);

    const maxResolution = layer.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    this._mapService.goTo(this._view, shape.coordinates, Math.ceil(zoom));
  }

  //#endregion
}
