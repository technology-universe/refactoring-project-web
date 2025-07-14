import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { Feature, Map, View } from 'ol';
import { VectorImage, Image } from 'ol/layer';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Draw, Modify, Select } from 'ol/interaction';
import { MapService } from '@app/core/map/services/map.service';
import { Point, Polygon } from 'ol/geom';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { DrawType } from '@app/core/map/enums/drawType';
import { ShapeModel as DocumentShapeModel } from '@app/pages/major-handling/shared/models/document.model';
import ImageSource from 'ol/source/Image';
import { Sidebar } from 'primeng/sidebar';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import {
  ChildTableModel,
  LayerListModel,
} from '@app/shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { environment } from '@env/environment';
import { ModifyEvent } from 'ol/interaction/Modify';
import { click } from 'ol/events/condition';
import { SelectEvent } from 'ol/interaction/Select';

@Component({
  selector: 'enterprise-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class EnterpriseMapComponent implements AfterViewInit {
  //#region Input, Output

  @ViewChild('map') private _mapElementRef?: ElementRef;

  @Input() set listShape(value: ShapeModel[]) {
    const source = this._drawExistLayer?.getSource();
    source?.once('clear', () => {
      if (!value?.length) return;
      const features = value
        .filter((item) => item?.coordinates)
        .map((item) => {
          const point = new Feature(
            item.type === DrawType.Polygon
              ? new Polygon(item.coordinates)
              : new Point(item.coordinates)
          );
          point.setProperties({ id: item?.['id'] });
          return point;
        });
      source?.addFeatures(features);
    });
    source?.clear();
    this._drawFocusLayer?.getSource()?.clear();
    this._drawFocusPolygonLayer?.getSource()?.clear();
  }

  @Input()
  get shapeModel(): ShapeModel {
    return this._shapeModel;
  }
  set shapeModel(value: ShapeModel) {
    this._drawFocusLayer?.getSource()?.clear();
    this._drawFocusPolygonLayer?.getSource()?.clear();
    if (!value) {
      this._registrySelectInteraction();
      return;
    }
    this._zoomToFeature(
      value,
      value.type === DrawType.Point
        ? this._drawFocusLayer
        : this._drawFocusPolygonLayer
    );
  }

  @Input()
  get isCreate(): boolean {
    return this._isCreate;
  }
  set isCreate(data: boolean) {
    if (data !== undefined) {
      this._isCreate = data;
      if (!data) this._abortCreateDrawInteraction();
      else this._registryCreateDrawInteraction();
    }
  }

  @Input() set config(value: { bbox: any; provinceId: string }) {
    this._bbox = value?.bbox;
    this._provinceId = value?.provinceId;
    if (!this._bbox || !this._provinceId) return;

    this._registryBaseLayer();
  }

  @Input() drawType: DrawType;

  @Output() onMapClicked = new EventEmitter<DocumentShapeModel>();
  @Output() onMapSelect = new EventEmitter<DocumentShapeModel>();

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
  private _districtTileLayer: Image<ImageSource>;
  private _wardTileLayer: Image<ImageSource>;
  private _districtVectorImageLayer: VectorImage<VectorSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _drawCreateLayer: VectorLayer<VectorSource>;
  private _drawExistLayer: VectorLayer<VectorSource>;
  private _drawFocusLayer: VectorLayer<VectorSource>;
  private _drawFocusPolygonLayer: VectorLayer<VectorSource>;
  private _drawCreate: Draw;
  private _selectClick: Select;

  //#endregion

  //#region Variable (Layer)

  private _shapeModel = null;
  private _isCreate: boolean = false;
  private _bbox: any;
  private _provinceId: string;

  childLayer: LayerListModel = new LayerListModel();

  //#endregion

  //#endregion

  //#region Constructor

  constructor(private _mapService: MapService) {}

  //#endregion

  //#region Lifecycle Hook

  ngAfterViewInit(): void {
    this._registryView();
    this._registryMap();
    this._registryFunctionLayer();
    this._registryFunctionLayerEvent();

    const source = this._drawFocusLayer?.getSource();
    const modify = new Modify({ source: source });
    modify.on('modifyend', (event: ModifyEvent) => {
      const feature = event.features?.getArray()?.[0] as Feature;
      const result = this.getShapeModel(feature);
      this.onMapClicked.emit(result);
    });
    this._map.addInteraction(modify);
    this._registrySelectInteraction();

    if (this._isCreate) {
      this._registryCreateDrawInteraction();
    }
    // this._zoomToFeature(this.listShape, this._drawExistLayer);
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
          WMTSCapabilities
        );
      this._wardTileLayer = this._mapService.initWardTileLayerByWMTSCapabilities(WMTSCapabilities);

      this._districtVectorImageLayer =
        this._mapService.initDistrictVectorImageLayer();
      this._wardVectorImageLayer = this._mapService.initWardVectorImageLayer();

      this._map.addLayer(this._districtTileLayer);
      this._map.addLayer(this._wardTileLayer);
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
    this._drawFocusLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_FOCUS_LAYER_STYLE
    );
    this._drawFocusPolygonLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_FOCUS_LAYER_STYLE
    );

    this._drawCreateLayer.unset('maxResolution');
    this._drawExistLayer.unset('maxResolution');
    this._drawFocusLayer.unset('maxResolution');
    this._drawFocusPolygonLayer.unset('maxResolution');

    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawExistLayer);
    this._map.addLayer(this._drawFocusLayer);
    this._map.addLayer(this._drawFocusPolygonLayer);
  }

  private _registryFunctionLayerEvent() {
    const drawCreateSource = this._drawCreateLayer.getSource();
    drawCreateSource.on('addfeature', (event) => {
      const feature = event.feature;
      const result = this.getShapeModel(feature);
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

    // const drawExistSource = this._drawExistLayer.getSource();
    // drawExistSource.on('addfeature', (event) => {
    //   const feature = event.feature;
    //   // Hạn chế số lượng Feature tối đa của lớp drawExistLayer là 1
    //   const features = drawExistSource.getFeatures();
    //   if (features?.length > 1) {
    //     features.forEach((element) => {
    //       if (element === feature) return;
    //       drawExistSource.removeFeature(element);
    //     });
    //   }
    // });
  }

  private _registryCreateDrawInteraction() {
    const drawSource = this._drawCreateLayer.getSource();
    if (!drawSource) return;

    this._drawCreate = this._mapService.initDrawInteraction(
      drawSource,
      this.drawType
    );
    this._map.addInteraction(this._drawCreate);
  }

  private _abortCreateDrawInteraction() {
    this._drawCreateLayer?.getSource()?.clear();
    if (!this._drawCreate) return;

    this._map.removeInteraction(this._drawCreate);
    this._drawCreate = undefined;
  }

  private _registrySelectInteraction() {
    if (this._selectClick) this._map.removeInteraction(this._selectClick);

    this._selectClick = new Select({
      condition: click,
      style: null,
      layers: [this._drawExistLayer],
    });
    this._map.addInteraction(this._selectClick);
    this._selectClick.on('select', (event: SelectEvent) => {
      const feature = event.selected?.[0] as Feature;
      const id = feature?.getProperties()?.['id'];
      this.onMapSelect.emit(id);
    });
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

  getShapeModel(feature: Feature) {
    if (!feature) return;
    const geometry = feature.getGeometry();
    if (geometry instanceof Polygon) {
      const polygon = geometry as Polygon;
      const coordinate = polygon.getFlatCoordinates();

      const result: DocumentShapeModel = {
        distWard: undefined,
        coord: coordinate,
        type: DrawType.Polygon,
      };
      return result;
    }

    if (geometry instanceof Point) {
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
      return result;
    }
  }

  //#endregion
}
