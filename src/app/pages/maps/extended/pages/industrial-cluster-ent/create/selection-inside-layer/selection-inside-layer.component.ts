import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import {
  ApiReturnModel,
  MapClickedModel,
  ShapeModel,
} from '@shared/models/global.model';
import { Map, View } from 'ol';
import { VectorImage, Tile } from 'ol/layer';
import TileSource from 'ol/source/Tile';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Draw } from 'ol/interaction';
import { MapService } from '@app/core/map/services/map.service';
import { Point, Polygon } from 'ol/geom';
import * as StyleConstant from '@app/core/map/constants/style.const';
import { DrawType } from '@app/core/map/enums/drawType';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LayerListModel } from '@app/shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { Coordinate } from 'ol/coordinate';
import { TranslateService } from '@ngx-translate/core';
import { Circle, Fill, Icon, Stroke, Style } from 'ol/style';
import { IndustrialClusterEnt } from '@app/pages/maps/extended/shared/models/extended-data.model';
import ImageLayer from 'ol/layer/Image';
import ImageSource from 'ol/source/Image';
import { environment } from '@env/environment';
@Component({
  selector: 'selection-inside-layer',
  templateUrl: './selection-inside-layer.component.html',
  styleUrls: ['./selection-inside-layer.component.scss'],
})
export class SelectionInsideLayerComponent implements AfterViewInit {
  //#region Input, Output

  @Input() set fillingInputShape(value: ShapeModel) {
    this._zoomToFeature(value, this._drawCreateLayer);
  }
  @Input() existShape: ShapeModel;
  @Input() linkData: any;
  @Input() parent: any;
  @Input() industrialClusterEntList: IndustrialClusterEnt[] = [];
  @Input() isDetail: boolean;
  @Output() onMapClick = new EventEmitter<MapClickedModel>();
  @ViewChild('map') private _mapElementRef?: ElementRef;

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
  private _singleHighlightLayer: VectorLayer<VectorSource>;
  private _wardTileLayer: ImageLayer<ImageSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _parentTileLayer: Tile<TileSource>;
  private _parentVectorImageLayer: VectorImage<VectorSource>;
  private _drawCreateLayer: VectorLayer<VectorSource>;
  private _drawExistParentLayer: VectorLayer<VectorSource>;
  private _drawExistLayer: VectorLayer<VectorSource>;
  private _drawCreate: Draw;
  private _modifyLayer: VectorLayer<VectorSource>;
  private _singleHighlightModifyLayer: VectorLayer<VectorSource>;
  private _singleSelectedLayer: VectorLayer<VectorSource>;
  private _singleHighlightSelectedLayer: VectorLayer<VectorSource>;

  //#endregion

  //#region Variable (Layer)
  private _dataLayer: Tile<TileSource>;
  childLayer: LayerListModel = new LayerListModel();

  //#endregion

  //#endregion

  //#region Constructor

  constructor(
    private pubSubService: PubSubService,
    private _mapService: MapService,
    private _layerListService: LayerListService,
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _translateService: TranslateService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngAfterViewInit(): void {
    this._registryView();
    this._registryMap();
    this.load(this.parent);
  }

  load(parent: any) {
    if (parent) {
      this._registryDataLayer();
      this._registryFunctionLayer();
      this._registryFunctionLayerEvent();
      if (!this.isDetail) {
        this._registryCreateDrawInteraction();
      }
    }
    this._registryBaseLayer();
    this._registryParentLayer();
    // this._zoomToParentFeature(this.parent?.parentData, this.parent?.parentLayer);
    // this._zoomToFeature(this.existShape, this._drawExistLayer);
    this.getCurrentObjClass(this.linkData?.code, this.linkData?.subCode);
  }

  //#endregion

  //#region Map
  //#region map

  private _registryDataLayer() {
    if (!this.parent?.parentLayer) return;
    const dataSource = this._mapService.initMultipleLayerTileWMSSourceByCode(
      []
    );
    this._dataLayer = this._mapService.initTileLayer(dataSource);

    const vectorSource = this._mapService.initVectorSourceByCode(
      this.parent?.parentLayer.codeOnDb
    );
    const vectorImageLayer =
      this._mapService.initVectorImageLayer(vectorSource);

    vectorSource.once('featuresloadend', (event) => {
      vectorImageLayer.setVisible(true);
      vectorImageLayer.setMaxResolution(this._dataLayer.getMaxResolution());
      if (!this.parent?.parentData) return;
      if (this.parent?.parentData.id) {
        this.pubSubService.onSelectLayerPub(this.parent?.parentLayer);
      }

      const features = event.features;
      const dataId = this.parent?.parentData.id;
      const maxResolution = this._dataLayer.getMaxResolution();
      this._zoomToParentFeature(features, dataId, maxResolution);
      this._zoomToFeature(this.existShape, this._drawExistLayer);
    });

    this._map.addLayer(vectorImageLayer);
    this.parent.parentLayer.vectorImageLayer = vectorImageLayer;
    this._map.addLayer(this._dataLayer);
  }

  handleZoomToFeature($event) {
    const data = $event.data;
    const layer = $event.layer as LayerListModel;
    if (!data || !layer) return;

    const dataId = data.id.value;
    const source = layer.vectorImageLayer.getSource();
    const singleHighlightSource = this._singleHighlightLayer.getSource();
    if (!dataId || !source || !singleHighlightSource) return;

    const features = source.getFeatures();
    if (!features?.length) return;

    const feature = features.find((element) => element.get('Id') === dataId);
    if (!feature) return;

    this._mapService.addFeature(
      this._singleHighlightModifyLayer?.getSource(),
      feature
    );
    this._mapService.modifyFeature(
      this._modifyLayer?.getSource(),
      feature,
      layer.iconUrl
    );
    // this._getDataSingleHighlightFeature(dataId, layer);
    singleHighlightSource.addFeature(feature);

    // const geometry = feature.getGeometry();
    // const coordinates = (geometry as Point | Polygon).getFirstCoordinate();
    // const maxResolution = this._singleHighlightLayer.getMaxResolution();
    // const zoom = this._view.getZoomForResolution(maxResolution);
    // this._mapService.goTo(this._view, coordinates, Math.ceil(zoom));
  }
  //#endregion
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

  private _registryParentLayer() {
    const parentLayerCode = this.parent?.parentLayer?.codeOnDb;
    if (!parentLayerCode) return;

    const parentTileLayerSource =
      this._mapService.initTileWMSSourceByCode(parentLayerCode);
    this._parentTileLayer = this._mapService.initTileLayer(
      parentTileLayerSource
    );

    const parentVectorImageLayerSource =
      this._mapService.initVectorSourceByCode(parentLayerCode);
    this._parentVectorImageLayer = this._mapService.initVectorImageLayer(
      parentVectorImageLayerSource
    );

    this._map.addLayer(this._parentTileLayer);
    this._map.addLayer(this._parentVectorImageLayer);
  }

  private _registryFunctionLayer() {
    this._drawCreateLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_LAYER_STYLE
    );
    this._drawExistParentLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_EXIST_LAYER_STYLE
    );
    this._drawExistLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_EXIST_LAYER_STYLE
    );
    this._singleHighlightModifyLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.STYLE_SINGLE_HIGHLIGHT_MODIFY_FEATURE
    );
    this._singleHighlightLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE
    );
    this._singleHighlightSelectedLayer = this._mapService.initVectorLayer(
      new VectorSource()
    );
    this._modifyLayer = this._mapService.initVectorLayer(new VectorSource());
    this._singleSelectedLayer = this._mapService.initVectorLayer(
      new VectorSource()
    );
    // this._drawCreateLayer.unset('maxResolution');
    // this._drawExistParentLayer.unset('maxResolution');
    // this._drawExistLayer.unset('maxResolution');

    this._map.addLayer(this._singleHighlightLayer);
    this._map.addLayer(this._singleHighlightSelectedLayer);
    this._map.addLayer(this._singleHighlightModifyLayer);
    this._map.addLayer(this._singleSelectedLayer);
    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawExistParentLayer);
    this._map.addLayer(this._drawExistLayer);
    this._map.addLayer(this._modifyLayer);
  }

  private _registryFunctionLayerEvent() {
    const drawCreateSource = this._drawCreateLayer.getSource();
    drawCreateSource.on('addfeature', (event) => {
      const feature = event.feature;
      const geometry = feature.getGeometry();
      const point = geometry as Point;
      const coordinate = point.getCoordinates();
      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const parentVectorImageSource = this._parentVectorImageLayer.getSource();
      const wardProperties = this._mapService.getWardPropertiesFeature(
        wardVectorImageSource,
        coordinate
      );
      const parentProperties = this._mapService.getWardPropertiesFeature(
        parentVectorImageSource,
        coordinate
      );

      const result: MapClickedModel = {
        ward: wardProperties,
        shape: {
          type: DrawType.Point,
          coordinates: coordinate,
        },
      };

      let error;

      // Kiểm tra ngoài tỉnh
      if (!wardProperties) {
        error = this._translateService.instant(
          'editor-widget-add_feature_error'
        );
      }

      // Kiểm tra ngoài cụm công nghiệp
      if (parentProperties?.code !== this.parent?.parentData?.code) {
        error =
          this._translateService.instant(
            'editor-widget-add_feature_error-outside_layer'
          ) +
          ' ' +
          this.parent?.parentData?.name;
      }

      // Hạn chế số lượng Feature tối đa của lớp drawCreateLayer là 1
      const features = drawCreateSource.getFeatures();
      if (features?.length) {
        if (!error) {
          features.forEach((element) => {
            if (element === feature) return;
            drawCreateSource.removeFeature(element);
          });
        } else {
          features.forEach((element) => {
            if (element === feature) drawCreateSource.removeFeature(element);
          });
          this._toastService.warning(error);
          return;
        }
      }

      // this._map.removeInteraction(this._drawCreate);
      this.onMapClick.emit(result);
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

    const drawExistParentSource = this._drawExistParentLayer.getSource();
    drawExistParentSource.on('addfeature', (event) => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp drawExistLayer là 1
      const features = drawExistParentSource.getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          drawExistParentSource.removeFeature(element);
        });
      }
    });

    // this._singleSelectedLayer.getSource().on('addfeature', event => {
    //   const feature = event.feature;
    //   // Hạn chế số lượng Feature tối đa của lớp singleSelectedLayer là 1
    //   const features = this._singleSelectedLayer.getSource().getFeatures();
    //   if (features?.length > 1) {
    //     features.forEach(element => {
    //       if (element === feature) return;
    //       this._singleSelectedLayer.getSource().removeFeature(element);
    //     });
    //   }
    // });
  }

  private _registryCreateDrawInteraction() {
    const drawSource = this._drawCreateLayer.getSource();
    const shapeType = DrawType.Point;
    this._drawCreate = this._mapService.initDrawInteraction(
      drawSource,
      shapeType
    );
    this._map.addInteraction(this._drawCreate);
  }

  private _registryFeature(data: ShapeModel, layer: LayerListModel) {
    if (!data || !layer) return;
    const singleSelectedLayerSource = this._singleSelectedLayer.getSource();
    if (!singleSelectedLayerSource) return;

    const coordinatesStringArr = data.coordinates.map(Number);
    const coordinates = coordinatesStringArr as Coordinate;
    if (!coordinates) return;

    const geometry = new Point(coordinates);
    const singleSelectedFeature = this._mapService.initFeature(geometry);
    singleSelectedFeature.setStyle(
      new Style({
        image: new Icon({
          src: layer.iconUrl,
          scale: 0.085,
        }),
      })
    );
    singleSelectedLayerSource.addFeature(singleSelectedFeature);
  }

  private _hightlightFeature(data: ShapeModel, layer: LayerListModel) {
    if (!data || !layer) return;
    const singleHighlightLayerSource =
      this._singleHighlightSelectedLayer.getSource();
    if (!singleHighlightLayerSource) return;

    const coordinatesStringArr = data.coordinates.map(Number);
    const coordinates = coordinatesStringArr as Coordinate;
    if (!coordinates) return;

    const geometry = new Point(coordinates);
    const singleHighlightFeature = this._mapService.initFeature(geometry);
    const iconStyle = new Style({
      image: new Icon({
        src: layer.iconUrl,
        scale: 0.08,
      }),
      zIndex: 1000,
    });

    // Create a border style (circle or regular polygon)
    const borderStyle = new Style({
      image: new Circle({
        radius: 25, // Adjust the radius of the circle to control the border size
        fill: new Fill({ color: 'transparent' }), // Set the fill color to transparent
        stroke: new Stroke({
          color: 'rgba(0, 255, 10, 1)', // Replace 'red' with your desired border color
          width: 2, // Adjust the border width as needed
        }),
      }),
    });

    const compoundStyle = [borderStyle, iconStyle];
    singleHighlightFeature.setStyle(compoundStyle);
    singleHighlightLayerSource.addFeature(singleHighlightFeature);
  }

  //#endregion

  //#region Event
  showIndClusEntList() {
    if (this.existShape) {
      this._hightlightFeature(this.existShape, this.childLayer);
    }
    for (const item of this.industrialClusterEntList) {
      this._registryFeature(item.shape, this.childLayer);
    }
  }
  //#endregion

  //#region Data

  private getCurrentObjClass(layerCode, layerSubCode) {
    this._layerListService
      .getObjClassByCodeAndSubCode(layerCode, layerSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as LayerListModel[];
            for (let oc of data) {
              if (oc.code.toLowerCase() === layerCode.toLowerCase()) {
                this.childLayer = oc;
                if (this.parent) {
                  this.showIndClusEntList();
                }
                break;
              }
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

  private _zoomToFeature(shape: ShapeModel, layer: VectorLayer<VectorSource>) {
    if (!shape?.coordinates || !layer) return;

    const drawCreateSource = layer.getSource();
    if (!drawCreateSource) return;
    const point = new Point(shape.coordinates);

    if (
      this.existShape &&
      this.existShape.coordinates[0] == shape.coordinates[0] &&
      this.existShape.coordinates[1] == shape.coordinates[1]
    )
      return;
    const feature = this._mapService.initFeature(point);
    if (!feature) return;

    drawCreateSource.addFeature(feature);

    this._registryDataLayer();
  }

  // private _zoomToParentFeature(parentData, parentLayer) {
  //   const data = parentData;
  //   const layer = parentLayer as LayerListModel;
  //   if (!data || !layer) return;

  //   const dataId = data.id;
  //   const source = layer.vectorImageLayer.getSource();
  //   if (!dataId || !source) return;
  //   const features = source.getFeatures();
  //   if (!features?.length) return;
  //   const feature = features.find(element => element.get('Id') === dataId);
  //   if (!feature) return;

  //   const geometry = feature.getGeometry();
  //   const coordinates = this._mapService.getCenterCoordinateOfPolygon(geometry as Polygon);
  //   const maxResolution = layer?.vectorImageLayer?.getMaxResolution();

  //   const zoom = this._view.getZoomForResolution(maxResolution);
  //   this._mapService.goTo(this._view, coordinates, Math.ceil(zoom) + 2);
  // }

  private _zoomToParentFeature(features, dataId, maxResolution) {
    if (!features?.length || !dataId) return;
    const feature = features.find((element) => element.get('Id') === dataId);
    if (!feature) return;

    const geometry = feature.getGeometry();
    const coordinates = this._mapService.getCenterCoordinateOfPolygon(
      geometry as Polygon
    );

    // const zoom = this._view.getZoomForResolution(maxResolution);
    const zoom = this.DEFAULT_ZOOM;
    this._mapService.goTo(this._view, coordinates, Math.ceil(zoom) + 2);
  }

  //#endregion
}
