import { Component, AfterViewInit, ViewChild, ElementRef, Input } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { PopupDataComponent } from '../reused/popup-data/popup-data.component';
import { LayerListComponent } from '../widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from '../widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from '../widgets/editor-widget/editor-widget.component';
import { PopupEditorComponent } from '../reused/popup-editor/popup-editor.component';
import { Basic } from '@core/lib/basic';
import { SelectedLayersModal, ListFeatureLayersModal } from '../shared/models/map.model';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListModel, LayerEditorModel, ClickResultModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { EditorWidgetConfig } from '../shared/configs/editor-widget.config';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { UserPermisisonModel } from '@shared/models/user-permission.model';
import Graphic from '@arcgis/core/Graphic';
import { environment } from '@env/environment';
import { MapServiceOL } from '@app/core/map-ol/services/map.service';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Draw, Interaction, Modify } from 'ol/interaction';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { Circle, Point, Polygon } from 'ol/geom';
import * as StyleConstant from '@app/core/map-ol/constants/style.const';
import { Feature } from 'ol';
import { VectorImage } from 'ol/layer';
import { Coordinate } from 'ol/coordinate';
import { SearchWidgetConfig } from '../widgets/search-widget/search-widget.config';
import { MapLib } from '@app/core/lib/map';
import { SRID } from '@app/core/map-ol/constants/srid.const';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements AfterViewInit {

  //#region Input, Output

  @Input() data: any;

  @ViewChild('map') mapElementRef?: ElementRef;
  @ViewChild(PopupDataComponent) popupDataComponent;
  @ViewChild(LayerListComponent) layerListComponent;
  @ViewChild(SearchWidgetComponent) searchWidgetComponent;
  @ViewChild(EditorWidgetComponent) editorWidgetComponent;
  @ViewChild(PopupEditorComponent) popupEditorComponent;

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
  _drawCreate: Draw;
  _drawSearch: Draw;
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

  clickData: object = {};
  clickLayerName: string = "";

  selectedLayerToEditor: LayerListModel;
  addingFeatureData: any;
  addingFeatureDistWard: any;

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
    // this._view.on("click", function(event){ 
    //   let currentZoom = this._view.zoom as Number;
    //   if (currentZoom >= 13){
    //     this.mapService.queryEachLayer(event, this.listVisibleLayers, currentZoom).then( e => {
    //       if (e) {
    //         this.highlightFeatureAndShowPopup(e);
    //       } else {
    //         this._popup.close();
    //       }
    //     })
    //   } else {
    //     this._popup.close();
    //   }
    // }.bind(this));

    // this.mapService.listenZoomEnd(this._view, () => {
    //   this._currentZoom = this._view.zoom;
    //   if(!this.isUpdatingFeature) this.mapService.removeDragGraphic();
    // })
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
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

  // Đã chuyển sang OpenLayers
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
        this.mapOLService.removeFeature(this._userPositionLayer);
      }
    });

    const districtImageLayer = this.mapOLService.initDistrictImageLayer();
    const wardImageLayer = this.mapOLService.initWardImageLayer();

    this._districtVectorImageLayer = this.mapOLService.initDistrictVectorImageLayer();
    this._wardVectorImageLayer = this.mapOLService.initWardVectorImageLayer();
    this._userPositionLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_USER_POSITION_LAYER_STYLE);
    this._singleHighlightLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE);
    this._multiHighlightLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_MULTI_HIGHLIGHT_LAYER_STYLE);
    this._multiReviewImportFeatureLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._drawCreateLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._drawSearchLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_DRAW_LAYER_STYLE);
    this._singleHighlightModifyLayer = this.mapOLService.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_MODIFY_FEATURE_STYLE);
    this._modifyLayer = this.mapOLService.initVectorLayer(new VectorSource());

    this._map.addLayer(districtImageLayer);
    this._map.addLayer(wardImageLayer);

    this._map.addLayer(this._districtVectorImageLayer);
    this._map.addLayer(this._wardVectorImageLayer);
    this._map.addLayer(this._userPositionLayer);
    this._map.addLayer(this._singleHighlightLayer);
    this._map.addLayer(this._multiHighlightLayer);
    this._map.addLayer(this._multiReviewImportFeatureLayer);
    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawSearchLayer);
    this._map.addLayer(this._singleHighlightModifyLayer);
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
      //   const source = element['vectorImageLayer']?.getSource();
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
        if (!dataId) return;

        const layer = this.listLayers.find(element => {
          const source = element['vectorImageLayer']?.getSource();
          if (!source) return;

          const hasFeature = source.hasFeature(feature);
          return hasFeature;
        });

        if (!layer) return;

        const maxResolution = layer['vectorImageLayer'].getMaxResolution();
        if (resolution > maxResolution) return;

        this.mapOLService.removeFeature(this._singleHighlightLayer);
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

            item['imageLayer'] = imageLayer;
            item['vectorImageLayer'] = vectorImageLayer;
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

  // Đã chuyển sang OpenLayers
  toggleLayer($event) {
    const type = $event.type;
    const isVisible = $event.checked;
    const data = $event.data;
    if (type === "single") {
      const item = data?.length ? data[0] : undefined;
      const layer = this.listLayers.find(layer => layer.code === item?.code);
      if (layer) {
        this.mapOLService.toggleImageLayer(layer['imageLayer'], isVisible);
        this.mapOLService.toggleImageLayer(layer['vectorImageLayer'], isVisible);
        if (!isVisible) {
          const features = layer['vectorImageLayer'].getSource().getFeatures();
          features.forEach(feature => {
            const featureId = feature.getId();
            this.mapOLService.removeFeature(this._singleHighlightLayer, featureId);
          });
        }
      }
    } else if (type === "all") {
      data?.forEach(element => {
        const layer = this.listLayers.find(layer => layer.code === element.code);
        if (layer) {
          this.mapOLService.toggleImageLayer(layer['imageLayer'], isVisible);
          this.mapOLService.toggleImageLayer(layer['vectorImageLayer'], isVisible);
          if (!isVisible) {
            const features = layer['vectorImageLayer'].getSource().getFeatures();
            features.forEach(feature => {
              const featureId = feature.getId();
              this.mapOLService.removeFeature(this._singleHighlightLayer, featureId);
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

  invisibleLayer(data: LayerListModel) {
    this.listVisibleLayers = Basic.removeObj(this.listVisibleLayers, data);
    this.listVisibleObjClasses = this.removeObj(this.listVisibleObjClasses, data);
    this.setVisibleImageLayer(this.returnMapServerId(data.layerUrl), false);
  }

  invisibleAllLayers() {
    this.mapImageLayers = this.mapService.initAllImageLayers(this.listMapServerId);
    this.listVisibleLayers = [];
    this.listVisibleObjClasses = [];
  }

  handleReviewImportFeature($event) {
    const { type, data } = $event;
    const features = data.map((element) => {
      if (type === "Point") {
        const coordStrArr = element.ShapeCoords.split(",");
        const coordinate = [
          parseFloat(coordStrArr[0]),
          parseFloat(coordStrArr[1]),
        ];
        const point = this.mapOLService.initFeature(new Point(coordinate));
        return point;
      }
      if (type === "Polygon") {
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

  // Đã chuyển sang Openlayers
  addFeature(data: object) {
    let obj = this.dataProcessingForActionObj(data);
    //create shape
    obj['shape'] = {
      type: this.selectedLayerToEditor.shapeType,
      coordinates: this.addingFeatureData
    }
    //create dist/ward
    if (this.selectedLayerToEditor.shapeType === "Point") {
      obj['district'] = {
        code: this.addingFeatureDistWard ? this.addingFeatureDistWard.district.code : ""
      }
      obj['ward'] = {
        code: this.addingFeatureDistWard ? this.addingFeatureDistWard.ward.code : ""
      }
    }

    this.mapService.addFeatureToLayer(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode, obj).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayerToEditor.name);
        const layer = this.listLayers.find(element => element.code === this.selectedLayerToEditor.code);
        if (!layer) return;

        layer['imageLayer'].getSource().refresh();
        layer['vectorImageLayer'].getSource().refresh();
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
    const obj = this.dataProcessingForActionObj(data) as any;

    const coordinates = obj?.shape?.coordinates;
    if (coordinates) {
      const districtVectorImageSource = this._districtVectorImageLayer.getSource();
      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const districtProperties = this.mapOLService.getDistrictPropertiesFeature(districtVectorImageSource, coordinates);
      const wardProperties = this.mapOLService.getWardPropertiesFeature(wardVectorImageSource, coordinates);

      obj.district = districtProperties;
      obj.ward = wardProperties;
    }

    this.mapOLService.updateFeatureToLayer(layer.code, layer.subCode, dataId, obj).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        const { data } = result;
        // this.mapService.removeDragGraphic();
        this.isUpdatingFeature = false;
        this.toast.success(this.translate.instant("editor-widget-update_success") + this.selectedLayerToUpdate.name);
        // //refresh popup and load layer
        // if (obj.shape) {
        //   this.mapImageLayers.refresh();
        //   this.getFeatureDataOfLayer(featureId, layer);
        // } else {
        //   this.mapImageLayers.refresh();
        //   this.getFeatureDataOfLayer(featureId, layer);
        //   this._popupEditor.closeAndRemoveGraphic();
        // }

        this._map.removeInteraction(this._modify);
        this._modify = undefined;

        const feature = this.mapOLService.getFirstOrDefaultFeature(this._singleHighlightLayer);
        const featureId = feature.getId();
        this.mapOLService.removeFeature(this._singleHighlightLayer, featureId);
        this.mapOLService.removeFeature(this._singleHighlightModifyLayer, featureId);
        this.mapOLService.removeFeature(this._modifyLayer, featureId);

        layer['imageLayer'].getSource().refresh();
        layer['vectorImageLayer'].getSource().refresh();

        this.popupDataComponent.close();
        // this._popup.refreshData(data);

        // publish add success to Editor Widget
        this.publishAddingSuccess();

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  deleteFeature($event) {
    // reload layer
    // this.mapImageLayers.refresh();
    // this.mapService.removeDragGraphic();
    const layerCode = $event.code;

    const layer = this.listLayers.find(element => element.code === layerCode);
    layer['imageLayer'].getSource().refresh();
  }

  onMeasure($event) {
    switch ($event) {
      case 'area':
        this.measurementWidget.activeTool = 'area';
        break;
      case 'distance':
        this.measurementWidget.activeTool = 'distance';
        break;
      case 'refresh':
        this.measurementWidget.startMeasurement();
        break;
      case 'delete':
        this.measurementWidget.clear();
        break;
      default:
        break;
    }
  }

  //#endregion

  //#region Event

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

  // Đã chuyển sang Openlayers
  handleDrawSearch($event) {
    const { layer, shapeType, radius } = $event;
    this._circleRadius = radius;
    if (!layer || !shapeType) return;

    this.abortDrawSearchEvent();

    const vectorImageLayer = layer['vectorImageLayer'];
    const drawSearchSource = this._drawSearchLayer.getSource();
    const multiHighlightSource = this._multiHighlightLayer.getSource();

    if (shapeType !== DrawType.CIRCLE_CHANGE_RADIUS) {
      this._centerCircleRadius = undefined;
    }

    switch (shapeType) {
      case DrawType.BOX:
        this._drawSearch = this.mapOLService.initDrawInteraction(drawSearchSource, shapeType);
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawend', event => {
          const geometry = event.feature.getGeometry();
          const extent = geometry.getExtent();
          const layerSource = vectorImageLayer?.getSource();
          if (!layerSource || !extent) return;

          const features = layerSource.getFeaturesInExtent(extent);
          multiHighlightSource.addFeatures(features);

          const listDataId = features.map(element => element.get('Id'));
          this.getDataMultiHighlightFeature(listDataId, layer);

          this._map.removeInteraction(this._drawSearch);
          // this._drawSearch = undefined;
        });
        break;

      case DrawType.CIRCLE:
        this._drawSearch = this.mapOLService.initDrawInteraction(drawSearchSource, shapeType);
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawend', event => {
          const geometry = event.feature.getGeometry();
          const extent = geometry.getExtent();
          const layerSource = vectorImageLayer?.getSource();
          if (!layerSource || !extent) return;

          const features = [];
          layerSource.forEachFeatureInExtent(extent, feature => {
            if (geometry.intersectsExtent(feature.getGeometry().getExtent())) {
              features.push(feature);
              multiHighlightSource.addFeature(feature);
            }
          });

          const listDataId = features.map(element => element.get('Id'));
          this.getDataMultiHighlightFeature(listDataId, layer);

          this._map.removeInteraction(this._drawSearch);
          // this._drawSearch = undefined;
        });
        break;

      case DrawType.POLYGON_FREEHAND:
        this._drawSearch = this.mapOLService.initDrawInteraction(drawSearchSource, shapeType);
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawend', event => {
          const geometry = event.feature.getGeometry();
          const extent = geometry.getExtent();
          const layerSource = vectorImageLayer?.getSource();
          if (!layerSource || !extent) return;

          const features = [];
          layerSource.forEachFeatureInExtent(extent, feature => {
            if (geometry.intersectsExtent(feature.getGeometry().getExtent())) {
              features.push(feature);
              multiHighlightSource.addFeature(feature);
            }
          });

          const listDataId = features.map(element => element.get('Id'));
          this.getDataMultiHighlightFeature(listDataId, layer);

          this._map.removeInteraction(this._drawSearch);
          // this._drawSearch = undefined;
        });
        break;

      case DrawType.CIRCLE_RADIUS:
        this._drawSearch = this.mapOLService.initDrawInteraction(drawSearchSource, shapeType);
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawstart', event => {
          const geometry = event.feature.getGeometry();
          const circle = geometry as Circle;
          if (this._centerCircleRadius) circle.setCenter(this._centerCircleRadius);
          circle.setRadius(this._circleRadius);
          const extent = geometry.getExtent();
          const layerSource = vectorImageLayer?.getSource();
          if (!layerSource || !extent) return;

          const features = [];
          layerSource.forEachFeatureInExtent(extent, feature => {
            if (geometry.intersectsExtent(feature.getGeometry().getExtent())) {
              features.push(feature);
              multiHighlightSource.addFeature(feature);
            }
          });

          const listDataId = features.map(element => element.get('Id'));
          this.getDataMultiHighlightFeature(listDataId, layer);

          this._drawSearch.finishDrawing();
        });

        this._drawSearch.on('drawend', event => {
          const geometry = event.feature.getGeometry();
          const circle = geometry as Circle;
          this._centerCircleRadius = circle.getCenter();
          this._map.removeInteraction(this._drawSearch);
          // this._drawSearch = undefined;
          return;
        });
        break;

      case DrawType.CIRCLE_CHANGE_RADIUS:
        if (!this._centerCircleRadius) break;
        const circle = new Circle(this._centerCircleRadius, radius);
        const extent = circle.getExtent();

        const feature = this.mapOLService.initFeature(new Point(this._centerCircleRadius));
        feature.setGeometry(circle);

        this._drawSearchLayer.getSource().addFeature(feature);

        const layerSource = vectorImageLayer?.getSource();
        if (!layerSource || !extent) return;

        const features = [];
        layerSource.forEachFeatureInExtent(extent, feature => {
          if (circle.intersectsExtent(feature.getGeometry().getExtent())) {
            features.push(feature);
            multiHighlightSource.addFeature(feature);
          }
        });

        const listDataId = features.map(element => element.get('Id'));
        this.getDataMultiHighlightFeature(listDataId, layer);
        break;

      default:
        break;
    }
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

  zoomToFeature($event) {
    const data = $event.data;
    const layer = $event.layer as LayerListModel;
    if (!data || !layer) return;

    const dataId = data.id.value;
    const source = layer['vectorImageLayer'].getSource();
    const singleHighlightSource = this._singleHighlightLayer.getSource();
    if (!dataId || !source || !singleHighlightSource) return;

    const features = source.getFeatures();
    if (!features?.length) return;

    const feature = features.find(element => element.get('Id') === dataId);
    if (!feature) return;

    this.getDataSingleHighlightFeature(dataId, layer);

    singleHighlightSource.addFeature(feature);

    const geometry = feature.getGeometry();
    const coordinates = geometry.getFirstCoordinate();
    const maxResolution = this._singleHighlightLayer.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    this.mapOLService.goTo(this._view, coordinates, Math.ceil(zoom));
  }

  // Đang chuyển sang OpenLayers
  onActionEditor($event) {
    if ($event.type == "submit") {
      if (!$event?.data) return;
      
      const coordinatesWGS84 = $event.data.map(coordinates => {
        const result = coordinates.map(coordinate => this.mapOLService.transformCoordinate(coordinate, SRID.VN2000.project, SRID.WGS84.project))
        return result;
      });
      
      const isComplex = MapLib.checkComplexPolygon(coordinatesWGS84?.flat());
      if (isComplex) {
        this.toast.error(this.translate.instant("editor-widget-error_polygon_complex"));
        return;
      }

      this.addingFeatureData = $event.data;
      this.addingFeatureDistWard = $event.distWard;

      this.openPopupCreateFeature(this.selectedLayerToEditor);
    }
    if ($event.type == "refresh") {
      this.onSelectLayerEditor({
        mode: EditorWidgetConfig.mode.handmade,
        data: this.selectedLayerToEditor
      });
      this._map.addInteraction(this._drawCreate);
    }
    if ($event.type == "cancel") {
      this.abortDrawCreateEvent();
      this.abortReviewImportFeatureEvent();
      this._drawCreate = undefined;
    }
  }

  onSubmitPopupCreate($event) {
    this.addFeature($event);
  }

  onSavePopupUpdate($event) {
    this.updateFeature(this.selectedLayerToUpdate, $event.id, $event.data)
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

  handleSelectLayer($event) {
    const { code, subCode } = $event;
    this.getLayerFields(code, subCode);
  }

  //#endregion

  //#region Data

  getTokenAndAddLayers() {
    this.mapService.loginToGetToken().subscribe(rs => {
      let result = rs as any;
      let token = result.accessToken;
      if (token) {
        this._qhpksddBasemapImage = this.mapService.initQHPKSDDBasemapImage(token);
        this._qhpksddBasemapImage.visible = false;
      }
      else this.toast.error(this.translate.instant("map-zoning_token_error"));
      this.addAllLayersToMap();
    }, error => {
      this.toast.error(this.translate.instant("map-zoning_token_error"));
      this.addAllLayersToMap();
    })
  }

  addAllLayersToMap() {
    this._wardBasemapImage = this.mapService.initWardBasemapImage();
    this._districtBasemapImage = this.mapService.initDistrictBasemapImage();
    this.layerListService.getList("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
        for (let item of this.listLayers) {
          if (item.layerUrl) {
            let layer = this.mapService.initFeatureLayer(item.layerUrl);
            layer.visible = false;
            this.listFeatureLayers.push({
              data: item,
              layer: layer
            });
            this.listMapServerId.push(this.returnMapServerId(item.layerUrl));
          }
        }
        this.mapImageLayers = this.mapService.initAllImageLayers(this.listMapServerId);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  highlightFeatureAndShowPopup(evt: any) {
    let featureId = evt.featureId;
    let layerInfor = evt.layer as LayerListModel;
    let geom = evt.geometry;
    this.mapService.highlightFeature(geom);
    this.getFeatureDataOfLayer(featureId, layerInfor)
  }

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

  // Đã chuyển sang OpenLayers
  getFeatureDataOfLayer(featureId: string, layer: LayerListModel) {
    this.mapService.getFeatureOfLayerById(featureId, layer.code, layer.subCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ClickResultModel;
        if (data) {
          this.clickData = data;
          this.clickLayerName = layer.name;
          this.openPopupDataAndHighlight(this.clickLayerName, layer.code, layer.subCode, this.clickData)
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  querySpatial($event) {
    let geometry = $event.geometry;
    this.selectedLayerToSearchSpatial = $event.layerData;
    this.selectedFeatureLayerToSearchSpatial = this.returnFeatureLayer(this.selectedLayerToSearchSpatial.id);
    this.mapService.spatialQueryFeaturelayer(this.selectedFeatureLayerToSearchSpatial, geometry, this.selectedLayerToSearchSpatial, (rs) => {
      //return data after call api get search spatial data
      this.searchWidgetComponent.onSpatialQueryResults(rs);
    })
  }

  handleSubmitInputCoordinates($event) {
    const coordinates = $event;
    if (!coordinates) return;

    const districtVectorImageSource = this._districtVectorImageLayer.getSource();
    const wardVectorImageSource = this._wardVectorImageLayer.getSource();
    const districtProperties = this.mapOLService.getDistrictPropertiesFeature(districtVectorImageSource, coordinates);
    const wardProperties = this.mapOLService.getWardPropertiesFeature(wardVectorImageSource, coordinates);

    this.addingFeatureDistWard = {
      district: districtProperties,
      ward: wardProperties
    };
    this.addingFeatureData = coordinates;

    const result = {
      distWard: this.addingFeatureDistWard,
      coord: this.addingFeatureData
    };

    this.editorWidgetComponent.subscribeDrawEnd(result);
  }

  // Đã chuyển sang OpenLayers
  onSelectLayerEditor($event) {
    this.popupEditorComponent.close();
    this.abortDrawCreateEvent();
    this.abortReviewImportFeatureEvent();

    const mode = $event.mode;
    if (!mode) return;

    this.selectedLayerToEditor = $event.data;
    this.getLayerFields(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode);

    if (mode == EditorWidgetConfig.mode.handmade) {
      const drawSource = this._drawCreateLayer.getSource();
      const shapeType = this.selectedLayerToEditor.shapeType;
      if (shapeType === DrawType.POINT) {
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

          this.addingFeatureDistWard = {
            district: districtProperties,
            ward: wardProperties
          };
          this.addingFeatureData = coordinate;

          const result = {
            distWard: this.addingFeatureDistWard,
            coord: this.addingFeatureData
          };

          this.editorWidgetComponent.subscribeDrawEnd(result);

          this._map.removeInteraction(this._drawCreate);
        });
      }
      if (shapeType === DrawType.POLYGON) {
        this._drawCreate = this.mapOLService.initDrawInteraction(drawSource, shapeType);
        this._map.addInteraction(this._drawCreate);

        this._drawCreate.on('drawend', event => {
          const geometry = event.feature.getGeometry();
          const polygon = geometry as Polygon;
          const coordinatesArray = polygon.getCoordinates();

          this.addingFeatureData = coordinatesArray;
          this.addingFeatureDistWard = {
            district: {
              name: "",
              code: "",
              type: ""
            },
            ward: {
              name: "",
              code: ""
            }
          }
          const result = {
            distWard: this.addingFeatureDistWard,
            coord: this.addingFeatureData
          }
          this.editorWidgetComponent.subscribeDrawEnd(result);

          this._map.removeInteraction(this._drawCreate);
        });
      }
    }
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

  //#endregion

  //#region Method

  closeOtherWidgets(openWidget: string) {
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

  openLayerlist() {
    if (!this.isShowLayerList) {
      this.layerListComponent.open();
      this.isShowLayerList = !this.isShowLayerList;
      this.closeOtherWidgets("layerlist");
    }
    else this.layerListComponent.close();
  }

  openEditorWidget() {
    if (!this.isShowEditorWidget) {
      this.editorWidgetComponent.open();
      this.isShowEditorWidget = !this.isShowEditorWidget;
      this.closeOtherWidgets("editor-widget");
    }
    else this.editorWidgetComponent.close();
  }

  closeLayerlist() {
    this.isShowLayerList = false;
  }

  openSearchWidget() {
    if (!this.isShowSearchWidget) {
      this.searchWidgetComponent.open();
      this.isShowSearchWidget = !this.isShowSearchWidget;
      this.closeOtherWidgets("search-widget");
    }
    else this.searchWidgetComponent.close();
  }

  closeSearchWidget() {
    this.isShowSearchWidget = false;
  }

  abortDrawSearchEvent() {
    this.mapOLService.clearInteractionsByType(this._map, this._drawSearch);
    this._drawSearchLayer.getSource().clear();
    this._multiHighlightLayer.getSource().clear();
  }

  abortDrawCreateEvent() {
    this.mapOLService.clearInteractionsByType(this._map, this._drawCreate);
    this._drawCreateLayer.getSource().clear();
  }

  abortReviewImportFeatureEvent() {
    this._multiReviewImportFeatureLayer.getSource().clear();
  }

  closeEditorWidget() {
    this.isShowEditorWidget = false;
  }

  // Đã chuyển sang OpenLayers
  openPopupCreateFeature(layer: LayerListModel) {
    let layerEditor = {
      name: layer.name,
      code: layer.code,
      subCode: layer.subCode
    } as LayerEditorModel;
    let size = "md";
    this.getLayerFields(layer.code, layer.subCode, fields => {
      this.popupEditorComponent?.open(layer, fields, size);
    });
  }

  // Đã chuyển sang OpenLayers
  openPopupUpdateFeature($event) {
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
    this.mapOLService.modifyFeature(this._modifyLayer, modifyFeature, layer.iconUrl);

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

  onClosePopupUpdate() {
    this.isUpdatingFeature = false;

    this._map.removeInteraction(this._modify);
    this._modify = undefined;

    this.mapOLService.removeFeature(this._singleHighlightModifyLayer);
    this.mapOLService.removeFeature(this._modifyLayer);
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
    // reload layer
    // this.mapImageLayers.refresh();
    // remove draw obj
    this.popupEditorComponent.close();
    // this.mapService.resetDraw();
    //publish to editor widget
    this.editorWidgetComponent.addingSuccess();
  }

  openPopupData(layerName: string, layerCode: string, layerSubCode: string, data: any) {
    this.popupDataComponent.open(layerName, data, layerCode, layerSubCode);
    this.popupEditorComponent.close();
  }

  openPopupDataAndHighlight(layerName: string, layerCode: string, layerSubCode: string, data: any) {
    this.popupDataComponent.open(layerName, data, layerCode, layerSubCode);
    this.popupEditorComponent.close();
    this.mapService.highlightFeatureByShape(data.shape);
  }

  closePopupData() {
    this.mapOLService.removeFeature(this._singleHighlightLayer);
    // this.mapService.removeHighlightFeature();
  }

  //#endregion

}