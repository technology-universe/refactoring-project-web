import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { MapClickedModel, ShapeModel } from '@shared/models/global.model';
import { Map, View } from 'ol';
import { VectorImage, Image } from 'ol/layer';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Draw } from 'ol/interaction';
import { MapService } from '@app/core/map/services/map.service';
import { MultiPolygon, Point, Polygon } from 'ol/geom';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { DrawType } from '@app/core/map/enums/drawType';
import { Coordinate } from 'ol/coordinate';
import { SRID } from '@app/core/map/constants/srid.const';
import { MapLib } from '@app/core/lib/map';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { environment } from '@env/environment';
import { GlobalVariables } from '@app/core/constant/global-variables';
import ImageSource from 'ol/source/Image';

@Component({
  selector: 'map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
})
export class MapComponent implements AfterViewInit {
  //#region Input, Output

  @ViewChild('map') private _mapElementRef?: ElementRef;

  @Output() onMapClick = new EventEmitter<MapClickedModel>();

  @Input() drawingMode = true;
  @Input() shapeType = DrawType.Point;
  @Input() coordinates: Coordinate | Coordinate[];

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
    private mapService: MapService,
    private _translateService: TranslateService,
    private _toastrService: ToastrService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngAfterViewInit(): void {
    this._registryView();
    this._registryMap();
    this._registryBaseLayer();
    this._registryFunctionLayer();
    this._registryFunctionLayerEvent();
    if (this.drawingMode) this._registryCreateDrawInteraction();

    if (this.shapeType && this.coordinates) {
      const shape: ShapeModel = {
        type: this.shapeType,
        coordinates: this.coordinates,
      };
      this.showPoint(shape);
    }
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
      this._districtTileLayer =
        this.mapService.initDistrictTileLayerByWMTSCapabilities(WMTSCapabilities);
      this._wardTileLayer =
        this.mapService.initWardTileLayerByWMTSCapabilities(WMTSCapabilities);

      this._districtVectorImageLayer =
        this.mapService.initDistrictVectorImageLayer();
      this._wardVectorImageLayer = this.mapService.initWardVectorImageLayer();

      this._map.addLayer(this._districtTileLayer);
      this._map.addLayer(this._wardTileLayer);
      this._map.addLayer(this._districtVectorImageLayer);
      this._map.addLayer(this._wardVectorImageLayer);
    });
  }

  private _registryFunctionLayer() {
    this._drawCreateLayer = this.mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_LAYER_STYLE
    );
    this._drawExistLayer = this.mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_EXIST_LAYER_STYLE
    );

    this._drawCreateLayer.unset('maxResolution');
    this._drawExistLayer.unset('maxResolution');

    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawExistLayer);
  }

  private _registryFunctionLayerEvent() {
    const drawCreateSource = this._drawCreateLayer.getSource();
    drawCreateSource.on('addfeature', (event) => {
      const feature = event.feature;
      const geometry = feature.getGeometry();
      const type = geometry.getType();
      let msg = '';
      let result: MapClickedModel;
      if (type === 'Point') {
        const point = geometry as Point;
        const coordinate = point.getCoordinates();
        const districtVectorImageSource =
          this._districtVectorImageLayer.getSource();
        const wardVectorImageSource = this._wardVectorImageLayer.getSource();
        const districtProperties = this.mapService.getDistrictPropertiesFeature(
          districtVectorImageSource,
          coordinate
        );
        const wardProperties = this.mapService.getWardPropertiesFeature(
          wardVectorImageSource,
          coordinate
        );

        result = {
          district: districtProperties,
          ward: wardProperties,
          shape: {
            type: DrawType.Point,
            coordinates: coordinate,
          },
        };

        // Kiểm tra ngoài tỉnh
        if (!wardProperties) {
          msg = this._translateService.instant(
            'editor-widget-add_feature_error'
          );
        }
      }

      if (type === 'Polygon') {
        const polygon = geometry as Polygon;
        const coordinatesArray = polygon.getCoordinates();
        const extent = polygon.getExtent();

        result = {
          district: null,
          ward: null,
          shape: {
            type: DrawType.Polygon,
            coordinates: coordinatesArray,
          },
        };

        const coordinatesWGS84 = coordinatesArray?.map((subCoordinates) => {
          const result = subCoordinates.map((coordinate) =>
            this.mapService.transformCoordinate(
              coordinate,
              SRID.VN2000.project,
              SRID.WGS84.project
            )
          );
          return result;
        });

        // Kiểm tra ngoài tỉnh
        const wardFeatures = this._wardVectorImageLayer
          .getSource()
          .getFeaturesInExtent(extent);
        if (wardFeatures?.length > 0) {
          const unionWardPolygon = wardFeatures.map(
            (wardFeature) => wardFeature.getGeometry() as Polygon
          );
          const unionWardFeature =
            this.mapService.unionPolygon(unionWardPolygon);
          let parentPolygon: Polygon;

          if (unionWardFeature.getType() === 'MultiPolygon') {
            const parentMultiPolygon = unionWardFeature as MultiPolygon;
            const parentPolygonCoordinates = parentMultiPolygon
              .getCoordinates()
              .sort((a, b) =>
                a[0].length > b[0].length
                  ? -1
                  : a[0].length < b[0].length
                  ? 1
                  : 0
              )[0];
            parentPolygon = new Polygon(parentPolygonCoordinates);
          } else {
            parentPolygon = unionWardFeature as Polygon;
          }

          const isFeatureInsideWard =
            this.mapService.isPolygonWithinPolygon(polygon, parentPolygon);
          const isFeatureIntersectWard =
            this.mapService.isPolygonIntersectPolygon(polygon, parentPolygon);
          if (!(isFeatureInsideWard && !isFeatureIntersectWard)) {
            msg = this._translateService.instant(
              'editor-widget-add_feature_error'
            );
          }
        } else {
          msg = this._translateService.instant(
            'editor-widget-add_feature_error'
          );
        }

        // Kiểm tra vẽ hình phức tạp
        if (coordinatesWGS84?.length > 0) {
          const isComplex = MapLib.checkComplexPolygon(coordinatesWGS84[0]);
          if (isComplex) {
            msg = this._translateService.instant(
              'editor-widget-error_polygon_complex'
            );
          }
        }
      }

      if (msg) {
        msg = msg.replace('{provinceName}', GlobalVariables.provinceName);
        this._toastrService.warning(msg);
        drawCreateSource.removeFeature(feature);
        return;
      }

      this.onMapClick.emit(result);

      // this._map.removeInteraction(this._drawCreate);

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
    const drawSource = this._drawCreateLayer.getSource();
    this._drawCreate = this.mapService.initDrawInteraction(
      drawSource,
      this.shapeType
    );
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

    if (shape.type === DrawType.Point) {
      const point = new Point(shape.coordinates);
      const feature = this.mapService.initFeature(point);
      if (!feature) return;

      drawCreateSource.addFeature(feature);

      const maxResolution = layer.getMaxResolution();
      const zoom = this._view.getZoomForResolution(maxResolution);
      this.mapService.goTo(this._view, shape.coordinates, Math.ceil(zoom));
    }

    if (shape.type === DrawType.Polygon) {
      const polygon = new Polygon(shape.coordinates);
      const feature = this.mapService.initFeature(polygon);
      if (!feature) return;

      drawCreateSource.addFeature(feature);

      const maxResolution = layer.getMaxResolution();
      const zoom = this._view.getZoomForResolution(maxResolution);
      const center = this.mapService.getCenterCoordinateOfPolygon(polygon);
      this.mapService.goTo(this._view, center, Math.ceil(zoom));
    }
  }

  //#endregion
}
