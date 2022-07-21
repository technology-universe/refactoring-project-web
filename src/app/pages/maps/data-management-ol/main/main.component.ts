import { Component, AfterViewInit, ViewChild, ElementRef, Input } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel, MapClickedModel } from '@shared/models/global.model';
import { PopupDataComponent } from '../reused/popup-data/popup-data.component';
import { LayerListComponent } from '../widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from '../widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from '../widgets/editor-widget/editor-widget.component';
import { PopupEditorComponent } from '../reused/popup-editor/popup-editor.component';
import { Basic } from '@core/lib/basic';
import { SelectedLayersModal, ListFeatureLayersModal, ImportExcelResultModel } from '../shared/models/map.model';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListModel, LayerEditorModel, ClickResultModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { EditorWidgetConfig } from '../shared/configs/editor-widget.config';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { UserPermisisonModel } from '@shared/models/user-permission.model';
import { environment } from '@env/environment';
import { MapServiceOL } from '@app/core/map-ol/services/map.service';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Draw, Modify, Snap } from 'ol/interaction';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { Circle, Geometry, Point, Polygon } from 'ol/geom';
import * as StyleConstant from '@app/core/map-ol/constants/style.const';
import { VectorImage } from 'ol/layer';
import { Coordinate } from 'ol/coordinate';
import { MapLib } from '@app/core/lib/map';
import { SRID } from '@app/core/map-ol/constants/srid.const';
import { ExportResultModalComponent } from '../shared/components/export-result-modal/export-result-modal.component';
import { PopupSize } from '../shared/configs/popupSize.config';
import { Feature, Overlay } from 'ol';
import { MeasureType } from '@app/core/map-ol/enums/measureType';
import { AddOnWidgetComponent } from '../widgets/add-on-widget/add-on-widget.component';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements AfterViewInit {

  //#region Input, Output

  @Input() data: any;

  @ViewChild('map') mapElementRef?: ElementRef;
  @ViewChild(PopupDataComponent) popupDataComponent: PopupDataComponent;
  @ViewChild(LayerListComponent) layerListComponent: LayerListComponent;
  @ViewChild(SearchWidgetComponent) searchWidgetComponent: SearchWidgetComponent;
  @ViewChild(EditorWidgetComponent) editorWidgetComponent: EditorWidgetComponent;
  @ViewChild(PopupEditorComponent) popupEditorComponent: PopupEditorComponent;
  @ViewChild(ExportResultModalComponent) exportResultModalComponent: ExportResultModalComponent;
  @ViewChild(AddOnWidgetComponent) addOnWidgetComponent: AddOnWidgetComponent;

  //#endregion

  //#region Constant

  arcgisServerUrl: string = environment.ARCGIS_SERVER_URL;

  //#endregion

  //#region Variable

  selectedLayerFieldsSearch: LayerFieldsModel[];
  selectedLayerFieldsEdit: LayerFieldsModel[];

  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _userPermission: UserPermisisonModel[] = [];
  //main
  _map: any;
  _view: any;
  _districtVectorImageLayer: VectorImage<VectorSource>;
  _wardVectorImageLayer: VectorImage<VectorSource>;
  _userPosition: any;
  _userPositionLayer: VectorLayer<VectorSource>;
  _singleHighlightLayer: VectorLayer<VectorSource>;
  _multiHighlightLayer: VectorLayer<VectorSource>;
  _multiReviewImportFeatureLayer: VectorLayer<VectorSource>;
  _drawCreateLayer: VectorLayer<VectorSource>;
  _drawSearchLayer: VectorLayer<VectorSource>;
  _modifyLayer: VectorLayer<VectorSource>;
  _singleHighlightModifyLayer: VectorLayer<VectorSource>;
  _measureLineLayer: VectorLayer<VectorSource>;
  _measurePolygonLayer: VectorLayer<VectorSource>;
  _drawCreate: Draw;
  _drawSearch: Draw;
  _drawMeasureLine: Draw;
  _drawMeasurePolygon: Draw;
  _overlayMeasureLine: Overlay;
  _overlayMeasurePolygon: Overlay;
  _modifyMeasureLine: Modify;
  _modifyMeasurePolygon: Modify;
  _snapMeasureLine: Snap;
  _snapMeasurePolygon: Snap;
  _modify: Modify;
  _centerCircleRadius: Coordinate;
  _circleRadius: number;
  _currentZoom: number = 10;
  _layerId: string;
  _data: any = [];
  _layerUrl: string = "";
  _crs_BDG: any;
  _districtBasemapImage: any;
  _wardBasemapImage: any;
  _qhpksddBasemapImage: any;
  _nextBasemap: string = "streets";

  isShowLayerList: boolean = false;
  isShowSearchWidget: boolean = false;
  isShowEditorWidget: boolean = false;
  isUpdatingFeature: boolean = false;

  /** Measurement widgets */
  measurementWidget;
  listLayers: LayerListModel[] = [];
  listFeatureLayers: ListFeatureLayersModal[] = [];
  /**to query spatial get click data*/
  listVisibleLayers: SelectedLayersModal[] = [];
  mapImageLayers: any;
  /**to call API get click data*/
  listVisibleObjClasses: LayerEditorModel[] = [];
  /**to gen SubLayers and show/hide MapImageLayer*/
  listMapServerId: number[] = [];

  coordinateData: MapClickedModel;
  clickLayerName: string = "";

  selectedLayerToEditor: LayerListModel;

  selectedLayerToUpdate: LayerListModel;

  selectedLayerToSearchSpatial: LayerListModel;
  selectedFeatureLayerToSearchSpatial: FeatureLayer;
  searchSpatialResultData: any;

  //#endregion

  //#region Constructor

  constructor(
    readonly mapService: MapService,
    readonly mapOLService: MapServiceOL,
    public layerListService: LayerListService,
    public pubSubService: PubSubService,
    private toast: ToastrService,
    private translate: TranslateService,
    private authService: AuthService,
    private userPermService: UserPermissionService
  ) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG();
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
    if (!this._isAdmin) {
      this.userPermService.getCurrentPermission(e => {
        this._userPermission = e as UserPermisisonModel[];
      })
    }
  }

  //#endregion

  //#region Lifecycle Hook

  ngAfterViewInit(): void {
    this.initMapOL();
  }

  //#endregion

  //#region Map

  initMap() {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false,
      showBasemapToggle: false,
    });
    // this.mapService.addAllMapWidgets();
    // this.measurementWidget = this.mapService.initMeasurement();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
    // this.getTokenAndAddLayers();
  }

  initMapOL() {
    this._view = this.mapOLService.initDefaultView();
    this._map = this.mapOLService.initDefaultMap(this.mapElementRef, this._view);
    this._userPosition = this.mapOLService.initTrackPosition(this._view);

    this._userPosition.on('change:tracking', event => {
      const geolocation = event.target;
      const tracking = geolocation.getTracking();
      if (tracking) {
        geolocation.once('change:accuracyGeometry', event => {
          const geolocation = event.target;
          const coordinates = geolocation.getPosition();
          if (!coordinates) return;

          const positionFeature = this.mapOLService.initFeature(new Point(coordinates));
          const projection = this._userPosition.getProjection().getCode();
          const maxResolution = this._userPositionLayer.getMaxResolution();
          const zoom = this._view.getZoomForResolution(maxResolution);
          this.mapOLService.addFeature(this._userPositionLayer, positionFeature);
          this.mapOLService.goTo(this._view, coordinates, Math.ceil(zoom), projection);
        });
      } else {
        this.mapOLService.removeFeature(this._userPositionLayer?.getSource());
      }
    });

    const districtImageLayer = this.mapOLService.initDistrictImageLayer();
    const wardImageLayer = this.mapOLService.initWardImageLayer();

    this._districtVectorImageLayer = this.mapOLService.initDistrictVectorImageLayer();
    this._wardVectorImageLayer = this.mapOLService.initWardVectorImageLayer();
    this._userPositionLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_USER_POSITION_LAYER_STYLE);
    this._multiHighlightLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_MULTI_HIGHLIGHT_LAYER_STYLE);
    this._singleHighlightLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE);
    this._multiReviewImportFeatureLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._drawCreateLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._drawSearchLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._singleHighlightModifyLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_MODIFY_FEATURE_STYLE);
    this._measureLineLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_MEASURE_FEATURE_STYLE);
    this._measurePolygonLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_MEASURE_FEATURE_STYLE);
    this._modifyLayer = this.mapOLService.initVectorLayer(new VectorSource());

    this._map.addLayer(districtImageLayer);
    this._map.addLayer(wardImageLayer);

    this._map.addLayer(this._districtVectorImageLayer);
    this._map.addLayer(this._wardVectorImageLayer);
    this._map.addLayer(this._userPositionLayer);
    this._map.addLayer(this._multiHighlightLayer);
    this._map.addLayer(this._singleHighlightLayer);
    this._map.addLayer(this._multiReviewImportFeatureLayer);
    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawSearchLayer);
    this._map.addLayer(this._singleHighlightModifyLayer);
    this._map.addLayer(this._measureLineLayer);
    this._map.addLayer(this._measurePolygonLayer);
    this._map.addLayer(this._modifyLayer);

    this._singleHighlightLayer.getSource().on('addfeature', event => {
      const { feature } = event;
      // const dataId = feature.getProperties()['Id'];

      // if (!dataId) return;

      // Hạn chế số lượng Feature tối đa của lớp singleHighlightLayer là 1
      const features = this._singleHighlightLayer.getSource().getFeatures();
      if (features?.length > 1) {
        features.forEach(element => {
          if (element === feature) return;
          this._singleHighlightLayer.getSource().removeFeature(element);
        });
      }

      // const layer = this.listLayers.find(element => {
      //   const source = element.vectorImageLayer?.getSource();
      //   if (!source) return;

      //   const hasFeature = source.hasFeature(feature);
      //   return hasFeature;
      // });

      // if (!layer) return;

      // this.getDataSingleHighlightFeature(dataId, layer);
    });

    this._map.on('click', event => {
      const resolution = this._view.getResolution();
      const pixel = event.pixel;
      const features = this._map.getFeaturesAtPixel(pixel);
      if (!features?.length) return;

      for (const feature of features) {
        // Không đánh dấu lớp Quận/huyện
        const isDistrictFeature = this._districtVectorImageLayer.getSource().hasFeature(feature);
        if (isDistrictFeature) continue;

        // Không đánh dấu lớp Phường/xã
        const isWardFeature = this._wardVectorImageLayer.getSource().hasFeature(feature);
        if (isWardFeature) continue;

        // Không đánh dấu cho marker mới tạo
        const isDrawCreateFeature = this._drawCreateLayer.getSource().hasFeature(feature);
        if (isDrawCreateFeature) continue;

        // Không đánh dấu cho feature tìm kiếm
        const isDrawSearchFeature = this._drawSearchLayer.getSource().hasFeature(feature);
        if (isDrawSearchFeature) continue;

        const dataId = feature.getProperties()['Id'];
        if (!dataId) continue;

        const layer = this.listLayers.find(element => {
          const source = element.vectorImageLayer?.getSource();
          if (!source) return;

          const hasFeature = source.hasFeature(feature);
          return hasFeature;
        });

        if (!layer) continue;

        const maxResolution = layer.vectorImageLayer.getMaxResolution();
        if (resolution > maxResolution) continue;

        this.mapOLService.removeFeature(this._singleHighlightLayer?.getSource());
        this.mapOLService.addFeature(this._singleHighlightLayer, feature);

        this.getDataSingleHighlightFeature(dataId, layer);

        break;
      }
    });

    this.layerListService.getList("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
        const sortedListLayers = [...this.listLayers].sort((curr, prev) => curr.shapeType < prev.shapeType ? 1 : curr.shapeType > prev.shapeType ? -1 : 0);
        for (let item of sortedListLayers) {
          if (item.codeOnDb) {
            const imageSource = this.mapOLService.initImageWMSSourceByCode(item.codeOnDb);
            const imageLayer = this.mapOLService.initImageLayer(imageSource);

            const vectorSource = this.mapOLService.initVectorSourceByCode(item.codeOnDb);
            const vectorImageLayer = this.mapOLService.initVectorImageLayer(vectorSource);
            vectorSource.once('featuresloadend', event => {
              vectorImageLayer.setVisible(false);
              vectorImageLayer.setMaxResolution(imageLayer.getMaxResolution());
            });

            imageLayer.setVisible(false);

            this._map.addLayer(imageLayer);
            this._map.addLayer(vectorImageLayer);

            item.imageLayer = imageLayer;
            item.vectorImageLayer = vectorImageLayer;
          }
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  refreshFeatureLayer(code: string, subCode: string) {
    let featureLayer;
    for (let fl of this.listVisibleLayers) {
      if (!subCode && fl.code === code) featureLayer = fl.layer;
      if (subCode && fl.code === code && fl.subCode === subCode) featureLayer = fl.layer;
    }
    if (featureLayer) featureLayer.refresh();
  }

  returnFeatureLayer(layerId: string) {
    for (let item of this.listVisibleLayers) {
      if (item.id === layerId) return item.layer;
    }
  }

  returnFeatureLayerByObjClass(code: string, subCode: string) {
    for (let item of this.listVisibleLayers) {
      if (subCode) {
        if (item.code === code && item.subCode === subCode) return item.layer;
      }
      else {
        if (item.code === code) return item.layer
      }
    }
  }

  returnMapServerId(layerUrl: string): number {
    let idStr = layerUrl.replace(`${this.arcgisServerUrl}/DataManagement/AllDataLayers_v1/FeatureServer/`, "");
    return parseInt(idStr)
  }

  setVisibleImageLayer(id: number, visible: boolean) {
    this.mapService.removeDragGraphic();
    const sublayer = this.mapImageLayers.findSublayerById(id);
    sublayer.visible = visible;
  }

  zoomToSublayerBound(layerUrl: string) {
    let id = this.returnMapServerId(layerUrl);
    const sublayer = this.mapImageLayers.findSublayerById(id);
    let query = sublayer.createQuery();
    query.where = "1=1";
    query.outSpatialReference = this._view.spatialReference;
    sublayer.queryFeatures(query).then(function (response) {
      this._view.goTo(response.features).then(() => {
        let zoom = this._view.zoom;
        if (zoom < 13) this._view.zoom = 13
      });
    }.bind(this));
  }

  toogleBasemap(type) {
    this._nextBasemap = type;
    if (this._nextBasemap === 'streets') this._map.basemap = 'topo-vector';
    else this._map.basemap = 'satellite';
  }

  toggleQhpksdd($event) {
    let isShow = $event as boolean;
    if (this._qhpksddBasemapImage) this._qhpksddBasemapImage.visible = isShow;
  }

  handleToggleLayer($event) {
    const type = $event.type;
    const isVisible = $event.checked;
    const data = $event.data;
    if (type === "single") {
      const item = data?.length ? data[0] : undefined;
      const layer = this.listLayers.find(layer => layer.code === item?.code);
      if (layer) {
        this.mapOLService.toggleImageLayer(layer?.imageLayer, isVisible);
        this.mapOLService.toggleImageLayer(layer.vectorImageLayer, isVisible);
        if (!isVisible) {
          const features = layer.vectorImageLayer.getSource().getFeatures();
          features.forEach(feature => {
            const featureId = feature.getId();
            this.mapOLService.removeFeature(this._singleHighlightLayer?.getSource(), featureId);
          });
        }
      }
    } else if (type === "all") {
      data?.forEach(element => {
        const layer = this.listLayers.find(layer => layer.code === element.code);
        if (layer) {
          this.mapOLService.toggleImageLayer(layer?.imageLayer, isVisible);
          this.mapOLService.toggleImageLayer(layer.vectorImageLayer, isVisible);
          if (!isVisible) {
            const features = layer.vectorImageLayer.getSource().getFeatures();
            features.forEach(feature => {
              const featureId = feature.getId();
              this.mapOLService.removeFeature(this._singleHighlightLayer?.getSource(), featureId);
            });
          }
        }
      });
    }
  }

  visibleLayer(data: LayerListModel) {
    let layer;
    for (let item of this.listFeatureLayers) {
      if (item.data.id === data.id) layer = item.layer;
    }

    this.setVisibleImageLayer(this.returnMapServerId(data.layerUrl), true);

    this.listVisibleLayers.push({
      layer: layer,
      id: data.id,
      code: data.code,
      subCode: data.subCode,
      name: data.name,
      mapImageId: this.returnMapServerId(data.layerUrl)
    })

    this.listVisibleObjClasses.push({
      code: data.code,
      subCode: data.subCode,
      name: data.name
    });
  }

  //#endregion

  //#region Event

  //#region Event (Search Widget)

  handleSelectLayerSearch($event) {
    const { code, subCode } = $event;
    this.abortAllEvent();
    this.getLayerFields(code, subCode);
  }

  handleDrawSearch($event) {
    const { layer, shapeType, radius } = $event;
    this._circleRadius = radius;
    if (!layer || !shapeType) return;

    this.abortAllEvent();
    const layerSource = layer.vectorImageLayer.getSource();
    const drawSearchSource = this._drawSearchLayer.getSource();
    const multiHighlightSource = this._multiHighlightLayer.getSource();

    if (shapeType !== DrawType.CircleChangeRadius) {
      this._centerCircleRadius = undefined;
    }

    switch (shapeType) {
      case DrawType.Box:
      case DrawType.Circle:
      case DrawType.PolygonFreehand:
        this._drawSearch = this.mapOLService.initDrawInteraction(drawSearchSource, shapeType);
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawend', event => {
          const feature = event.feature;

          const features = this.mapOLService.getIntersectFeature(layerSource, feature);
          multiHighlightSource.addFeatures(features);

          const listDataId = features.map(element => element.get('Id'));
          this.getDataMultiHighlightFeature(listDataId, layer);

          this._map.removeInteraction(this._drawSearch);
        });
        break;

      case DrawType.CircleRadius:
        this._drawSearch = this.mapOLService.initDrawInteraction(drawSearchSource, shapeType);
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawstart', event => {
          const feature = event.feature;
          const geometry = feature.getGeometry();
          const circle = geometry as Circle;
          if (this._centerCircleRadius) circle.setCenter(this._centerCircleRadius);
          circle.setRadius(this._circleRadius);

          const features = this.mapOLService.getIntersectFeature(layerSource, feature);
          multiHighlightSource.addFeatures(features);

          const listDataId = features.map(element => element.get('Id'));
          this.getDataMultiHighlightFeature(listDataId, layer);

          this._drawSearch.finishDrawing();
        });

        this._drawSearch.on('drawend', event => {
          const geometry = event.feature.getGeometry();
          const circle = geometry as Circle;
          this._centerCircleRadius = circle.getCenter();
          this._map.removeInteraction(this._drawSearch);
          return;
        });
        break;

      case DrawType.CircleChangeRadius:
        if (!this._centerCircleRadius) break;
        const circle = this.mapOLService.initCircleGeometry(this._centerCircleRadius, radius)

        const feature = this.mapOLService.initFeature(new Point(this._centerCircleRadius));
        feature.setGeometry(circle);

        this._drawSearchLayer.getSource().addFeature(feature);

        const features = this.mapOLService.getIntersectFeature(layerSource, feature);
        multiHighlightSource.addFeatures(features);

        const listDataId = features.map(element => element.get('Id'));
        this.getDataMultiHighlightFeature(listDataId, layer);
        break;

      default:
        this.mapOLService.clearInteractionsByType(this._map, this._drawSearch);
        break;
    }
  }

  handleClearDrawSearch($event) {
    if (!this._drawSearch) return;

    this.abortDrawSearchEvent();
    this._drawSearch = undefined;
  }

  handleRefreshDrawSearch($event) {
    if (!this._drawSearch) return;

    this.abortDrawSearchEvent();
    this._centerCircleRadius = undefined;
    this._map.addInteraction(this._drawSearch);
  }

  handleExportDataDrawSearchToExcel($event) {
    const { data, layer } = $event;

    const searchLayer = {
      code: layer.code,
      subCode: layer.subCode,
      name: layer.name
    } as LayerEditorModel;

    if (!data?.length) return;

    const listDataId = data.map(element => element.id.value);
    this.exportDataDrawSearchToExcel(listDataId, searchLayer);
  }

  handleExportDataAttributeSearchToExcel($event) {
    const { searchKey, layer } = $event;
    if (!layer) return;

    this.exportDataAttributeSearchToExcel(searchKey, layer);
  }

  //#endregion

  //#region Event (Editor Widget)

  handleSubmitEditorWidget($event) {
    const data = $event as MapClickedModel;
    if (!data) return;

    const shape = data?.shape;
    if (!shape) return;

    const { type, coordinates } = shape;

    this.coordinateData = {
      shape: {
        coordinates: coordinates,
        type: type,
      },
      district: data.district,
      ward: data.ward,
    }

    this.openPopupCreateFeature(this.selectedLayerToEditor);
  }

  handleRefreshEditorWidget() {
    this.handleSelectLayerEditor({
      mode: EditorWidgetConfig.mode.handmade,
      data: this.selectedLayerToEditor
    });
    this._map.addInteraction(this._drawCreate);
  }

  handleCancelEditorWidget() {
    this.abortDrawCreateEvent();
    this.abortReviewImportFeatureEvent();
    this._drawCreate = undefined;
  }

  handleSubmitImportExcelEditorWidget($event) {
    const dataSubmit = $event;
    if (!dataSubmit) return;

    const selectedLayer = dataSubmit.selectedLayer as LayerListModel;
    const { excelFileData, fileUpload, callback } = dataSubmit;
    if (!selectedLayer || !excelFileData || !fileUpload) return;

    this.importExcel(selectedLayer, excelFileData, fileUpload, callback);
  }

  handleReviewImportExcelEditorWidget($event) {
    this.abortAllEvent();

    const { type, data } = $event;
    const features = data.map((element) => {
      if (type === DrawType.Point) {
        const coordStrArr = element.ShapeCoords.split(",");
        const coordinate = [
          parseFloat(coordStrArr[0]),
          parseFloat(coordStrArr[1]),
        ];
        const point = this.mapOLService.initFeature(new Point(coordinate));
        return point;
      }
      if (type === DrawType.Polygon) {
        const coordStrArr = element.ShapeCoords.split(";");
        const coordinates = [];
        for (const coordStr of coordStrArr) {
          const coord = coordStr.split(",");
          const coordinate = [parseFloat(coord[0]), parseFloat(coord[1])];
          coordinates.push(coordinate);
        }
        const polygon = this.mapOLService.initFeature(new Polygon([coordinates]));
        return polygon;
      }
    });
    this._multiReviewImportFeatureLayer.getSource().clear();
    this._multiReviewImportFeatureLayer.getSource().addFeatures(features);
  }

  handleSubmitInputCoordinateEditorWidget($event) {
    if (!$event) return;
    const coordinate = $event;

    const districtVectorImageSource = this._districtVectorImageLayer.getSource();
    const wardVectorImageSource = this._wardVectorImageLayer.getSource();
    const districtProperties = this.mapOLService.getDistrictPropertiesFeature(districtVectorImageSource, coordinate);
    const wardProperties = this.mapOLService.getWardPropertiesFeature(wardVectorImageSource, coordinate);

    this.coordinateData = {
      shape: {
        type: this.selectedLayerToEditor.shapeType,
        coordinates: coordinate
      },
      district: districtProperties,
      ward: wardProperties,
    };

    // Kiểm tra ngoài tỉnh Bình Dương
    if (!districtProperties || !wardProperties) {
      this.coordinateData.error = "editor-widget-add_feature_error";
    }

    // Kiểm tra điểm/vùng trùng nhau
    const messageError = this.checkIntersectFeature(this.selectedLayerToEditor.vectorImageLayer.getSource(), DrawType.Point, coordinate);
    if (messageError) {
      this.coordinateData.error = messageError;
    }

    this.mapOLService.clearInteractionsByType(this._map, this._drawCreate);

    const point = this.mapOLService.initFeature(new Point(coordinate));
    this._drawCreateLayer.getSource().addFeature(point);

    const maxResolution = this._drawCreateLayer.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    this.mapOLService.goTo(this._view, coordinate, Math.ceil(zoom));

    this.editorWidgetComponent.subscribeDrawEnd(this.coordinateData);
  }

  handleSelectLayerEditor($event) {
    this.popupEditorComponent.close();

    this.abortAllEvent();

    const mode = $event.mode;
    if (!mode) return;

    this.selectedLayerToEditor = $event.data;
    this.getLayerFields(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode);

    if (mode == EditorWidgetConfig.mode.handmade) {
      const drawSource = this._drawCreateLayer.getSource();
      const shapeType = this.selectedLayerToEditor.shapeType;
      if (shapeType === DrawType.Point) {
        this._drawCreate = this.mapOLService.initDrawInteraction(drawSource, shapeType);
        this._map.addInteraction(this._drawCreate);

        this._drawCreate.on('drawend', event => {
          const geometry = event.feature.getGeometry();
          const point = geometry as Point;
          const coordinate = point.getCoordinates();

          const districtVectorImageSource = this._districtVectorImageLayer.getSource();
          const wardVectorImageSource = this._wardVectorImageLayer.getSource();
          const districtProperties = this.mapOLService.getDistrictPropertiesFeature(districtVectorImageSource, coordinate);
          const wardProperties = this.mapOLService.getWardPropertiesFeature(wardVectorImageSource, coordinate);

          const result: MapClickedModel = {
            district: districtProperties,
            ward: wardProperties,
            shape: {
              type: shapeType,
              coordinates: coordinate
            },
          };

          // Kiểm tra ngoài tỉnh Bình Dương
          if (!districtProperties || !wardProperties) {
            this.coordinateData.error = "editor-widget-add_feature_error";
          }

          // Kiểm tra điểm/vùng trùng nhau
          const messageError = this.checkIntersectFeature(this.selectedLayerToEditor?.vectorImageLayer?.getSource(), shapeType, coordinate);
          if (messageError) {
            result.error = messageError;
          }

          this.editorWidgetComponent.subscribeDrawEnd(result);

          this._map.removeInteraction(this._drawCreate);
        });
      }
      if (shapeType === DrawType.Polygon) {
        this._drawCreate = this.mapOLService.initDrawInteraction(drawSource, shapeType);
        this._map.addInteraction(this._drawCreate);

        this._drawCreate.on('drawend', event => {
          const geometry = event.feature.getGeometry();
          const polygon = geometry as Polygon;
          const coordinatesArray = polygon.getCoordinates();
          const extent = polygon.getExtent();

          const result: MapClickedModel = {
            district: null,
            ward: null,
            shape: {
              type: this.selectedLayerToEditor.shapeType,
              coordinates: coordinatesArray
            }
          };

          const coordinatesWGS84 = coordinatesArray?.map(subCoordinates => {
            const result = subCoordinates.map(coordinate => this.mapOLService.transformCoordinate(coordinate, SRID.VN2000.project, SRID.WGS84.project))
            return result;
          });

          // Kiểm tra ngoài tỉnh Bình Dương
          const districtFeatures = this._districtVectorImageLayer.getSource().getFeaturesInExtent(extent);
          if (districtFeatures?.length > 0) {
            const unionDistrictPolygon = districtFeatures.map(districtFeature => districtFeature.getGeometry() as Polygon);
            const unionDistrictFeature = this.mapOLService.unionPolygon(unionDistrictPolygon);
            const isFeatureInsideDistrict = this.mapOLService.isPolygonWithinPolygon(polygon, unionDistrictFeature as Polygon);
            const isFeatureIntersectDistrict = this.mapOLService.isPolygonIntersectPolygon(polygon, unionDistrictFeature as Polygon);
            if (!(isFeatureInsideDistrict && !isFeatureIntersectDistrict)) {
              result.error = "editor-widget-add_feature_error";
            }
          }

          // Kiểm tra vẽ hình phức tạp
          if (coordinatesWGS84?.length > 0) {
            const isComplex = MapLib.checkComplexPolygon(coordinatesWGS84[0]);
            if (isComplex) {
              result.error = "editor-widget-error_polygon_complex";
            }
          }

          // Kiểm tra điểm/vùng trùng nhau
          const messageError = this.checkIntersectFeature(this.selectedLayerToEditor?.vectorImageLayer?.getSource(), shapeType, coordinatesArray);
          if (messageError) {
            result.error = messageError;
          }

          this.editorWidgetComponent.subscribeDrawEnd(result);

          this._map.removeInteraction(this._drawCreate);
        });
      }
    }
  }

  //#endregion

  //#region Event (Popup)

  handleOpenPopupUpdateFeature($event) {
    this.abortAllEvent();
    this.selectedLayerToUpdate = $event.layer as LayerListModel;
    const data = $event.data;
    const size = $event.size;
    const coordinates = data.shape.coordinates;
    this.getLayerFields(this.selectedLayerToUpdate.code, this.selectedLayerToUpdate.subCode, fields => {
      this.popupEditorComponent?.open(this.selectedLayerToUpdate, fields, size, data);
      this.popupEditorComponent?.setCoordinatesFeature(coordinates);
    });
    this.isUpdatingFeature = true;

    const features = this._singleHighlightLayer?.getSource()?.getFeatures();
    if (!features?.length) return;

    const modifyFeature = features[0];
    const modifyFeatureId = modifyFeature.getId().toString();
    const layerCode = modifyFeatureId.split('.')?.length ? modifyFeatureId.split('.')[0] : undefined;
    const layer = this.listLayers.find(element => element.codeOnDb === layerCode);
    if (!layer) return;

    this.mapOLService.addFeature(this._singleHighlightModifyLayer, modifyFeature);
    this.mapOLService.modifyFeature(this._modifyLayer?.getSource(), modifyFeature, layer.iconUrl);

    if (this.selectedLayerToUpdate.shapeType === DrawType.Point) {
      this._modify = this.mapOLService.initModifyInteraction(this._modifyLayer);
      this._modify.on('modifyend', event => {
        const features = event.features?.getArray();
        const activeFeature = features?.length ? features[0] : undefined;
        if (!activeFeature) return;

        const geometry = activeFeature.getGeometry();
        const point = geometry as Point;
        const coordinates = point.getCoordinates();

        this.popupEditorComponent?.setCoordinatesFeature(coordinates);
      });
      this._map.addInteraction(this._modify);
    }
  }

  handleSubmitPopupCreate($event) {
    const data = $event;
    const obj = this.dataProcessingForActionObj(data);
    //create shape
    obj['shape'] = this.coordinateData.shape;
    //create dist/ward
    if (this.selectedLayerToEditor.shapeType === DrawType.Point) {
      obj['district'] = this.coordinateData.district;
      obj['ward'] = this.coordinateData.ward;
    }

    this.addFeature(obj);
  }

  handleSavePopupUpdate($event) {
    const data = $event.data;
    const obj = this.dataProcessingForActionObj(data) as any;

    if (this.selectedLayerToUpdate.shapeType === DrawType.Point) {
      // Kiểm tra điểm/vùng trùng nhau
      const messageError = this.checkIntersectFeature(this.selectedLayerToUpdate?.vectorImageLayer?.getSource(), obj?.shape?.type, obj?.shape?.coordinates);
      if (messageError) {
        this.toast.error(this.translate.instant(messageError));
        return;
      }
    }

    const coordinates = obj?.shape?.coordinates;
    if (coordinates) {
      const districtVectorImageSource = this._districtVectorImageLayer.getSource();
      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const districtProperties = this.mapOLService.getDistrictPropertiesFeature(districtVectorImageSource, coordinates);
      const wardProperties = this.mapOLService.getWardPropertiesFeature(wardVectorImageSource, coordinates);

      if (!districtProperties || !wardProperties) {
        this.toast.error(this.translate.instant("editor-widget-add_feature_error"));
        return;
      }

      obj.district = districtProperties;
      obj.ward = wardProperties;
    }

    this.updateFeature(this.selectedLayerToUpdate, $event.id, obj);
  }

  handleDeleteFeature($event) {
    const layerCode = $event.code;
    const layer = this.listLayers.find(element => element.code === layerCode);
    layer?.imageLayer?.getSource()?.refresh();
    layer?.vectorImageLayer?.getSource()?.refresh();
  }

  handleClosePopupData() {
    this.mapOLService.removeFeature(this._singleHighlightLayer?.getSource());
  }

  handleClosePopupUpdate() {
    this.isUpdatingFeature = false;

    this._map.removeInteraction(this._modify);
    this._modify = undefined;

    this.mapOLService.removeFeature(this._singleHighlightModifyLayer?.getSource());
    this.mapOLService.removeFeature(this._modifyLayer?.getSource());
  }

  //#endregion

  //#region Event (Map)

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

    const feature = features.find(element => element.get('Id') === dataId);
    if (!feature) return;

    this.getDataSingleHighlightFeature(dataId, layer);

    singleHighlightSource.addFeature(feature);

    const geometry = feature.getGeometry();
    const coordinates = (geometry as Point | Polygon).getFirstCoordinate();
    const maxResolution = this._singleHighlightLayer.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    this.mapOLService.goTo(this._view, coordinates, Math.ceil(zoom));
  }

  handleZoom($event) {
    const stepZoom = Number($event);
    if (isNaN(stepZoom)) return;

    this.mapOLService.adjustZoomView(this._view, stepZoom);
  }

  handleGoToHome($event) {
    this.mapOLService.goTo(this._view);
  }

  handleTrackPosition($event) {
    const tracking = Boolean($event);
    this._userPosition.setTracking(tracking);
  }

  handleOpenLayerlist() {
    this.closeOtherWidgets("layerlist");
    if (!this.isShowLayerList) {
      this.layerListComponent.open();
      this.isShowLayerList = !this.isShowLayerList;
    }
    else this.layerListComponent.close();
  }

  handleOpenSearchWidget() {
    this.closeOtherWidgets("search-widget");
    if (!this.isShowSearchWidget) {
      this.searchWidgetComponent.open();
      this.isShowSearchWidget = !this.isShowSearchWidget;
    }
    else this.searchWidgetComponent.close();
  }

  handleOpenEditorWidget() {
    this.closeOtherWidgets("editor-widget");
    if (!this.isShowEditorWidget) {
      this.editorWidgetComponent.open();
      this.isShowEditorWidget = !this.isShowEditorWidget;
    }
    else this.editorWidgetComponent.close();
  }

  handleCloseLayerlist() {
    this.isShowLayerList = false;
  }

  handleCloseSearchWidget() {
    this.isShowSearchWidget = false;
    this.abortDrawSearchEvent();
  }

  handleCloseEditorWidget() {
    this.isShowEditorWidget = false;
    this.abortDrawCreateEvent();
  }

  //#endregion

  //#region Event (Add-on)

  handleMeasure($event) {
    this.abortDrawSearchEvent();
    this.abortDrawCreateEvent();
    this.abortDrawUpdateEvent();
    this.abortReviewImportFeatureEvent();
    const type = $event as MeasureType;
    let measureTooltipElement: HTMLElement;
    let measureTooltip: Overlay;

    const polygonElement = this._overlayMeasurePolygon?.getElement();
    const lineElement = this._overlayMeasureLine?.getElement();

    switch (type) {
      case MeasureType.Area:
        this.toggleDrawMeasureEvent(MeasureType.Area);

        if (polygonElement) polygonElement.hidden = false;
        if (lineElement) lineElement.hidden = true;
        if (this._drawMeasurePolygon) break;

        measureTooltipElement = document.createElement('div');
        this.setStyleOverlay(measureTooltipElement);
        measureTooltip = this.mapOLService.createHelpTooltip(measureTooltipElement);
        this._overlayMeasurePolygon = measureTooltip;
        this._map.addOverlay(measureTooltip);

        this._drawMeasurePolygon = this.mapOLService.initDrawInteraction(this._measurePolygonLayer.getSource(), DrawType.Polygon, StyleConstant.DEFAULT_MEASURE_DRAW_STYLE);
        this._modifyMeasurePolygon = this.mapOLService.initModifyInteraction(this._measurePolygonLayer);
        this._snapMeasurePolygon = this.mapOLService.initSnapInteraction(this._measurePolygonLayer.getSource());
        this._map.addInteraction(this._drawMeasurePolygon);
        this._map.addInteraction(this._modifyMeasurePolygon);
        this._map.addInteraction(this._snapMeasurePolygon);

        this._drawMeasurePolygon.on('drawstart', event => {
          const feature = event.feature;
          feature.getGeometry().on('change', event => {
            const geom = event.target;
            const output = this.mapOLService.formatArea(geom);
            const tooltipCoord = geom.getInteriorPoint().getCoordinates();
            const polygonElement = this._overlayMeasurePolygon?.getElement();
            if (polygonElement) {
              polygonElement.innerHTML = output;
            }
            measureTooltip.setPosition(tooltipCoord);
          });
        });

        this._drawMeasurePolygon.on('drawend', event => {
          measureTooltip.setOffset([0, -7]);
          measureTooltipElement = null;
          this.mapOLService.createMeasureTooltip(measureTooltipElement);
          this._map.removeInteraction(this._drawMeasurePolygon);
        });

        break;
      case MeasureType.Distance:
        this.toggleDrawMeasureEvent(MeasureType.Distance);

        if (polygonElement) polygonElement.hidden = true;
        if (lineElement) lineElement.hidden = false;
        if (this._drawMeasureLine) break;

        measureTooltipElement = document.createElement('div');
        this.setStyleOverlay(measureTooltipElement);
        measureTooltip = this.mapOLService.createHelpTooltip(measureTooltipElement);
        this._overlayMeasureLine = measureTooltip;
        this._map.addOverlay(measureTooltip);

        this._drawMeasureLine = this.mapOLService.initDrawInteraction(this._measureLineLayer.getSource(), DrawType.LineString, StyleConstant.DEFAULT_MEASURE_DRAW_STYLE);
        this._modifyMeasureLine = this.mapOLService.initModifyInteraction(this._measureLineLayer);
        this._snapMeasureLine = this.mapOLService.initSnapInteraction(this._measureLineLayer.getSource());
        this._map.addInteraction(this._drawMeasureLine);
        this._map.addInteraction(this._modifyMeasureLine);
        this._map.addInteraction(this._snapMeasureLine);

        this._drawMeasureLine.on('drawstart', event => {
          const feature = event.feature;
          feature.getGeometry().on('change', event => {
            const geom = event.target;
            const output = this.mapOLService.formatLength(geom);
            const tooltipCoord = geom.getLastCoordinate();
            const polygonElement = this._overlayMeasureLine?.getElement();
            if (polygonElement) {
              polygonElement.innerHTML = output;
            }
            measureTooltip.setPosition(tooltipCoord);
          });
        });

        this._drawMeasureLine.on('drawend', event => {
          measureTooltip.setOffset([0, -7]);
          measureTooltipElement = null;
          this.mapOLService.createMeasureTooltip(measureTooltipElement);
          this._map.removeInteraction(this._drawMeasureLine);
        });

        break;
      case MeasureType.Refresh:
        if (this._measurePolygonLayer.getOpacity()) {
          if (polygonElement) polygonElement.parentNode?.removeChild(polygonElement);
          this.abortDrawMeasureEvent(MeasureType.Area);
          this.handleMeasure(MeasureType.Area);
        }
        else if (this._measureLineLayer.getOpacity()) {
          if (lineElement) lineElement.parentNode?.removeChild(lineElement);
          this.abortDrawMeasureEvent(MeasureType.Distance);
          this.handleMeasure(MeasureType.Distance);
        }
        break;
      case MeasureType.Delete:
        if (polygonElement) polygonElement.parentNode?.removeChild(polygonElement);
        if (lineElement) lineElement.parentNode?.removeChild(lineElement);
        this.abortDrawMeasureEvent();
        break;
      default:
        break;
    }
  }

  //#endregion

  //#endregion

  //#region Data

  getDataSingleHighlightFeature(dataId: string, layer: LayerListModel) {
    this.mapOLService.getFeatureOfLayerById(dataId, layer.code, layer.subCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ClickResultModel;
        if (data) {
          this.openPopupData(layer.name, layer.code, layer.subCode, data);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getDataMultiHighlightFeature(listDataId: string[], layer: LayerListModel) {
    if (!listDataId?.length || !layer) {
      this.searchWidgetComponent.showDataDrawSearch([]);
      return;
    }

    this.mapOLService.getFeatureOfLayerByListId(listDataId, layer).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result?.data?.data;
        if (!data?.length) return;

        this.searchWidgetComponent.showDataDrawSearch(data);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getLayerFields(layerCode, layerSubCode, callback?: Function) {
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(response => {
      const result = response as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data as LayerFieldsModel[];
        this.selectedLayerFieldsEdit = data;
        this.selectedLayerFieldsSearch = data;

        if (callback instanceof Function) {
          callback(data);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  exportDataDrawSearchToExcel(listDataId: string[], searchLayer: LayerEditorModel) {
    this.mapOLService.exportDrawSearchDataToExcel(listDataId, searchLayer).subscribe(rs => {
      Basic.exportExcel(rs, searchLayer.code);
    }, error => {
      this.toast.error(error.message);
    });
  }

  exportDataAttributeSearchToExcel(searchKey: string, layer: LayerEditorModel) {
    this.mapOLService.exportAttributeSearchDataToExcel(layer.code, layer.subCode, searchKey).subscribe(rs => {
      Basic.exportExcel(rs, layer.code);
    }, error => {
      this.toast.error(error.message);
    })
  }

  importExcel(selectedLayer: LayerListModel, excelFileData, fileUpload, callback) {
    this.mapOLService.importFeatureByExcelToLayer(selectedLayer.code, selectedLayer.subCode, fileUpload).subscribe(rs => {
      if (callback instanceof Function) callback();

      const result = rs as ApiReturnModel;
      if (!this.authService.checkInvalidResponse(result)) {
        this.exportResultModalComponent.open(excelFileData, result.data);
      }

      selectedLayer?.imageLayer?.getSource().refresh();
      selectedLayer?.vectorImageLayer?.getSource().refresh();
    }, error => {
      if (callback instanceof Function) callback();
      this.toast.error(error.message);
    })
  }

  addFeature(data: object) {
    this.mapOLService.addFeatureToLayer(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayerToEditor.name);
        const layer = this.listLayers.find(element => element.code === this.selectedLayerToEditor.code);
        if (!layer) return;

        layer?.imageLayer?.getSource()?.refresh();
        layer?.vectorImageLayer?.getSource()?.refresh();

        // publish add success to Editor Widget
        this.publishAddingSuccess();

        this._map.removeInteraction(this._drawCreate);
        this._drawCreate = undefined;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  updateFeature(layer: LayerListModel, dataId: string, data: object) {
    this.mapOLService.updateFeatureToLayer(layer.code, layer.subCode, dataId, data).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.isUpdatingFeature = false;
        this.toast.success(this.translate.instant("editor-widget-update_success") + this.selectedLayerToUpdate.name);

        this._map.removeInteraction(this._modify);
        this._modify = undefined;

        const feature = this.mapOLService.getFirstOrDefaultFeature(this._singleHighlightLayer?.getSource());
        const featureId = feature.getId();
        this.mapOLService.removeFeature(this._singleHighlightLayer?.getSource(), featureId);
        this.mapOLService.removeFeature(this._singleHighlightModifyLayer?.getSource(), featureId);
        this.mapOLService.removeFeature(this._modifyLayer?.getSource(), featureId);

        layer?.imageLayer?.getSource().refresh();
        layer.vectorImageLayer.getSource().refresh();

        this.popupDataComponent.close();

        // publish add success to Editor Widget
        this.publishAddingSuccess();

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //#endregion

  //#region Method

  closeOtherWidgets(openWidget: string) {
    this.abortAllEvent();
    switch (openWidget) {
      case "layerlist":
        this.searchWidgetComponent.close();
        this.editorWidgetComponent.close();
        break;
      case "search-widget":
        this.layerListComponent.close();
        this.editorWidgetComponent.close();
        break;
      case "editor-widget":
        this.layerListComponent.close();
        this.searchWidgetComponent.close();
        break;
      default:
        break;
    }
  }

  removeObj(array: LayerEditorModel[], obj: LayerListModel) {
    if (obj.subCode) {
      return array.filter(item => (item.code != obj.code && item.subCode != obj.subCode));
    } else {
      return array.filter(item => item.code != obj.code);
    }
  }

  abortDrawSearchEvent() {
    this.mapOLService.clearInteractionsByType(this._map, this._drawSearch);
    this._drawSearchLayer.getSource().clear();
    this._multiHighlightLayer.getSource().clear();
    this.searchWidgetComponent?.clearAttributesSearch();
  }

  abortDrawCreateEvent() {
    this.mapOLService.clearInteractionsByType(this._map, this._drawCreate);
    this._drawCreateLayer.getSource().clear();
    this.editorWidgetComponent?.clearResultDrawCreate();
  }

  abortDrawUpdateEvent() {
    this.mapOLService.clearInteractionsByType(this._map, this._modify);
    this._modifyLayer.getSource().clear();
    this._singleHighlightModifyLayer.getSource().clear();
    this.popupEditorComponent?.close();
  }

  abortReviewImportFeatureEvent() {
    this._multiReviewImportFeatureLayer.getSource().clear();
  }

  abortDrawMeasureEvent(type: MeasureType = null) {
    if (type === MeasureType.Area || type === null) {
      this.mapOLService.removeFeature(this._measurePolygonLayer.getSource());
      this._map.removeInteraction(this._drawMeasurePolygon);
      this._map.removeInteraction(this._modifyMeasurePolygon);
      this._map.removeInteraction(this._snapMeasurePolygon);
      this._map.removeOverlay(this._overlayMeasurePolygon);
      this._drawMeasurePolygon = undefined;
      this._modifyMeasurePolygon = undefined;
      this._snapMeasurePolygon = undefined;
      this._overlayMeasurePolygon = undefined;
    }
    if (type === MeasureType.Distance || type === null) {
      this.mapOLService.removeFeature(this._measureLineLayer.getSource());
      this._map.removeInteraction(this._drawMeasureLine);
      this._map.removeInteraction(this._modifyMeasureLine);
      this._map.removeInteraction(this._snapMeasureLine);
      this._map.removeOverlay(this._overlayMeasureLine);
      this._drawMeasureLine = undefined;
      this._modifyMeasureLine = undefined;
      this._snapMeasureLine = undefined;
      this._overlayMeasurePolygon = undefined;
    }
    if (type === null) {
      this.addOnWidgetComponent.abortMeasurementWidget();
      this.addOnWidgetComponent.closeIntroInfoModal();
    }
  }

  abortAllEvent() {
    this.abortDrawSearchEvent();
    this.abortDrawCreateEvent();
    this.abortDrawUpdateEvent();
    this.abortDrawMeasureEvent();
    this.abortReviewImportFeatureEvent();
  }

  toggleDrawMeasureEvent(type: MeasureType) {
    if (type !== MeasureType.Area && type !== MeasureType.Distance) return;

    const isActive = type === MeasureType.Area;
    this._measureLineLayer?.setOpacity(Number(!isActive));
    this._drawMeasureLine?.setActive(!isActive);
    this._modifyMeasureLine?.setActive(!isActive);
    this._snapMeasureLine?.setActive(!isActive);

    this._measurePolygonLayer?.setOpacity(Number(isActive));
    this._drawMeasurePolygon?.setActive(isActive);
    this._modifyMeasurePolygon?.setActive(isActive);
    this._snapMeasurePolygon?.setActive(isActive);
  }

  openPopupCreateFeature(layer: LayerListModel) {
    const layerEditor = {
      name: layer.name,
      code: layer.code,
      subCode: layer.subCode
    } as LayerEditorModel;
    const size = PopupSize.MD;
    this.getLayerFields(layer.code, layer.subCode, fields => {
      this.popupEditorComponent?.open(layer, fields, size);
    });
  }

  dataProcessingForActionObj(data) {
    let obj = {}
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any
      if (_value.componentUi == "Combobox(SingleChoice)") {
        if (_value.value) {
          obj[key] = {
            code: _value.value
          }
        } else {
          obj[key] = null
        }
      } else if (_value.type == "ArrayObjType" && _value.componentUi == "Combobox(MultiChoice)") {
        if (_value.value) {
          let stringArr = _value.value as string[];
          let arr = [];
          for (let i of stringArr) {
            arr.push({
              code: i
            })
          }
          obj[key] = arr;
        } else {
          obj[key] = null
        }
      } else if (_value.type == "string" && _value.componentUi == "InputText") {
        obj[key] = Basic.trimAndRemoveDoubleSpace(_value.value);
      } else if (_value.type == "DateTime") {
        obj[key] = Basic.DateTimeLocalToDateTime(_value.value);
      } else {
        obj[key] = _value.value;
      }
      //edit coordinates/district/ward
      if (key === "district" || key === "shape") {
        obj["district"] = {
          code: _value.code
        };
      }
      if (key === "ward") {
        obj["ward"] = {
          code: _value.code
        };
      }
      if (key === "shape") {
        obj["shape"] = _value;
      }
      //applied fields
      if (key === "appliedFields") {
        obj["appliedFields"] = _value;
      }
    }

    return obj;
  }

  publishAddingSuccess() {
    this.popupEditorComponent.close();
    this.editorWidgetComponent.addingSuccess();
  }

  openPopupData(layerName: string, layerCode: string, layerSubCode: string, data: any) {
    this.popupDataComponent.open(layerName, data, layerCode, layerSubCode);
    this.popupEditorComponent.close();
  }

  checkIntersectFeature(source: VectorSource, type: string, coordinates: Coordinate | Coordinate[][]): string {
    let messageError = 'editor-widget-error_geometry_invalid';
    if (!source || !type || !coordinates) return messageError;

    let geometry: Geometry;
    if (type === DrawType.Point) {
      geometry = this.mapOLService.initCircleGeometry(coordinates as Coordinate);
      messageError = 'editor-widget-error_point_intersect';
    }
    else if (type === DrawType.Polygon) {
      geometry = new Polygon(coordinates);
      messageError = 'editor-widget-error_polygon_intersect';
    }

    if (!geometry) {
      return messageError;
    }

    const feature = this.mapOLService.initFeature(geometry);
    const features = this.mapOLService.getIntersectFeature(source, feature);
    if (features?.length === 0) {
      messageError = undefined;
    }
    return messageError;
  }

  setStyleOverlay(element: HTMLElement) {
    element.style.position = 'relative';
    element.style.background = '#ffcc33';
    element.style.borderRadius = '4px';
    element.style.color = 'black';
    element.style.padding = '4px 8px';
    element.style.opacity = '0.7';
    element.style.whiteSpace = 'nowrap';
    element.style.fontSize = '12px';
    element.style.cursor = 'default';
    element.style.userSelect = 'none';
    element.style.fontWeight = 'bold';
  }

  //#endregion

}