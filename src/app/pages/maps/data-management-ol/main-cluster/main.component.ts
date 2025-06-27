import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Input,
} from '@angular/core';
import { Basic } from '@core/lib/basic';
import { MapLib } from '@app/core/lib/map';

import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { MapService } from '@app/core/map/services/map.service';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';

import {
  ApiReturnModel,
  MapClickedModel,
  ShapeModel,
} from '@shared/models/global.model';
import {
  LayerListModel,
  LayerEditorModel,
  ClickResultModel,
  LayerFieldsModel,
  LayerGroupModel,
  ObjTypeModel,
} from '@shared/models/layerlist.model';
import { UserPermisisonModel } from '@shared/models/user-permission.model';

import { Map, Overlay, View, Geolocation, Feature } from 'ol';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { VectorImage, Tile } from 'ol/layer';
import { Coordinate } from 'ol/coordinate';
import { Draw, Modify, Snap } from 'ol/interaction';
import {
  Circle,
  Geometry,
  LineString,
  MultiPolygon,
  Point,
  Polygon,
} from 'ol/geom';
import { Units } from '@turf/helpers';

import * as StyleConstant from '@app/core/map/constants/style.const';
import { SRID } from '@app/core/map/constants/srid.const';

import { DrawType } from '@app/core/map/enums/drawType';
import { MeasureType } from '@app/core/map/enums/measureType';

import { EditorWidgetConfig } from '../shared/configs/editor-widget.config';
import { PopupSize } from '../shared/configs/popup-size.config';

import { AddOnWidgetComponent } from '../widgets/add-on-widget/add-on-widget.component';
import { PopupDataComponent } from '../reused/popup-data/popup-data.component';
import { PopupDataDynamicComponent } from '../reused-dynamic/popup-data/popup-data.component';
import { LayerListClusterComponent as LayerListComponent } from '../widgets/layer-list-cluster/layer-list.component';
import { SearchWidgetComponent } from '../widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from '../widgets/editor-widget/editor-widget.component';
import { PopupEditorComponent } from '../reused/popup-editor/popup-editor.component';
import { ExportResultModalComponent } from '../shared/components/export-result-modal/export-result-modal.component';
import { WidgetType } from '../shared/configs/widget-type.config';
import TileSource from 'ol/source/Tile';
import { NgxCaptureComponent } from 'ngx-capture';
import { CaptureType } from '@app/core/map/enums/capture-type';
import html2canvas from 'html2canvas';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { Subscription, fromEvent } from 'rxjs';
import { delay } from 'rxjs/operators';
import { PopupSummaryComponent } from '../reused/popup-summary/popup-summary.component';
import { BasemapType } from '@app/core/map/enums/basemapId';
import ImageSource from 'ol/source/Image';
import ImageLayer from 'ol/layer/Image';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { TableStatus } from '@app/shared/enums/table-status.enum';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { PopupEditorDynamicComponent } from '../reused-dynamic/popup-editor/popup-editor.component';
import { StatusType } from '@app/shared/enums/status.type.enum';
import { MainService } from '@app/core/services/main/main.service';
import { environment } from '@env/environment';
import { PopupService } from '../shared/services/popup.service';
import { MapClusterService } from '@app/core/map/services/map.cluster.service';
import WMTSCapabilities from 'ol/format/WMTSCapabilities';
import * as turf from '@turf/turf';
import { ParamService } from '@app/core/services/system/param.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ParamModel } from '@app/shared/models/param.model';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainClusterComponent implements AfterViewInit {
  //#region Input, Output

  @Input() private _data: any;

  @ViewChild('map', { static: true }) private _mapElementRef?: ElementRef;
  @ViewChild('scaleLine') private _scaleLineElementRef?: ElementRef;

  @ViewChild(PopupDataComponent)
  private _popupDataComponent: PopupDataComponent;
  @ViewChild(PopupDataDynamicComponent)
  private _popupDataDynamicComponent: PopupDataDynamicComponent;
  @ViewChild(PopupSummaryComponent)
  private _popupSummaryComponent: PopupSummaryComponent;
  @ViewChild(LayerListComponent)
  private _layerListComponent: LayerListComponent;
  @ViewChild(SearchWidgetComponent)
  private _searchWidgetComponent: SearchWidgetComponent;
  @ViewChild(EditorWidgetComponent)
  private _editorWidgetComponent: EditorWidgetComponent;
  @ViewChild(PopupEditorComponent)
  private _popupEditorComponent: PopupEditorComponent;
  @ViewChild(PopupEditorDynamicComponent)
  private _popupEditorDynamicComponent: PopupEditorDynamicComponent;

  @ViewChild(ExportResultModalComponent)
  private _exportResultModalComponent: ExportResultModalComponent;
  @ViewChild(AddOnWidgetComponent)
  private _addOnWidgetComponent: AddOnWidgetComponent;
  @ViewChild(NgxCaptureComponent)
  private _ngxCaptureComponent: NgxCaptureComponent;

  //#endregion

  //#region Constant

  private readonly DEFAULT_ZOOM_RESOLUTION = !isNaN(
    Number(environment.DEFAULT_ZOOM_RESOLUTION)
  )
    ? Number(environment.DEFAULT_ZOOM_RESOLUTION)
    : 2;
  private readonly _PROVINCE_NAME = GlobalVariables.provinceName;
  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDA;

  readonly BASEMAP_TYPE = BasemapType;

  //#endregion

  //#region Variable

  //#region Variable (Map)

  private _map: Map;
  private _view: View;
  private _districtTileLayer: ImageLayer<ImageSource>;
  private _wardTileLayer: ImageLayer<ImageSource>;
  private _districtVectorImageLayer: VectorImage<VectorSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _dataLayer: Tile<TileSource> | ImageLayer<ImageSource>;
  private _dataClusterSource: VectorSource;
  private _userPosition: Geolocation;
  private _userPositionLayer: VectorLayer<VectorSource>;
  private _singleHighlightLayer: VectorLayer<VectorSource>;
  private _singleHighlightClusterLayer: VectorLayer<VectorSource>;
  private _singleHighlightLogLayer: VectorLayer<VectorSource>;
  private _multiHighlightLayer: VectorLayer<VectorSource>;
  private _multiReviewImportFeatureLayer: VectorLayer<VectorSource>;
  private _drawCreateLayer: VectorLayer<VectorSource>;
  private _drawSearchLayer: VectorLayer<VectorSource>;
  private _modifyLayer: VectorLayer<VectorSource>;
  private _singleHighlightModifyLayer: VectorLayer<VectorSource>;
  private _measureLineLayer: VectorLayer<VectorSource>;
  private _measurePolygonLayer: VectorLayer<VectorSource>;
  private _drawCreate: Draw;
  private _drawSearch: Draw;
  private _drawMeasureLine: Draw;
  private _drawMeasurePolygon: Draw;
  private _overlayMeasureLine: Overlay;
  private _overlayMeasurePolygon: Overlay;
  private _modify: Modify;
  private _modifyMeasureLine: Modify;
  private _modifyMeasurePolygon: Modify;
  private _snapMeasureLine: Snap;
  private _snapMeasurePolygon: Snap;
  private _centerCircleRadius: Coordinate;
  private _circleRadius: number;

  basemapType: BasemapType = BasemapType.Map;

  //#endregion

  //#region Variable (Permission)

  private _isAdmin: boolean = false;
  private _userPermission: UserPermisisonModel[] = [];
  private $toggleFooterSubjectEvent: Subscription;
  private popupSubscription: Subscription;
  private _WMTSCapabilities!: WMTSCapabilities;

  currentRole: string = '';

  //#endregion

  //#region Variable (Layer)

  layerGroupData: LayerGroupModel[] = [];
  listLayers: LayerListModel[] = [];
  sortedListLayers: LayerListModel[] = [];
  selectedLayerFieldsSearch: LayerFieldsModel[];
  listFieldType: ObjTypeModel[] = [];
  selectedFeaturesOnMap: Feature[] = [];

  selectedFeatureId: string;
  selectedFeatureLayerCode: string;
  selectedFeatureLayerSubCode: string;

  _isShowLayerList: boolean = false;
  _isShowSearchWidget: boolean = false;
  _isShowEditorWidget: boolean = false;

  private _coordinateData: MapClickedModel;
  private _selectedLayerToEditor: LayerListModel;
  private _selectedLayerToUpdate: LayerListModel;

  //#endregion

  //#region Variable (Add-on)

  isCapturing: boolean;
  isCropScreen: boolean;
  isSelectFeaturesPopup = false;
  isCollapsed = true;

  //#endregion

  //#region Variable (General)

  // private $valueEmittedSubjectEvent: Subscription;
  private $mouseUpEvent: Subscription;
  private $mouseDownEvent: Subscription;
  private _mouseCaptureStart;
  private _mouseCaptureEnd;
  // valueEmitter = new Subject<any>();
  // valueEmitted$ = this.valueEmitter.asObservable();
  bbox: any;
  domainId: string;
  provinceId: string;
  state: any;

  //#endregion

  //#endregion

  //#region Constructor

  constructor(
    private _router: Router,
    private _mapService: MapService,
    private _mapClusterService: MapClusterService,
    private _pubSubService: PubSubService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _userPermService: UserPermissionService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _dynamicByAreaService: DynamicByAreaService,
    private _mainService: MainService,
    private _popupService: PopupService,
    private _paramService: ParamService
  ) {
    //check permission
    this._isAdmin = this._authService.isAdmin();
    this.currentRole = this._authService.getCurrentRole();
    if (!this._isAdmin) {
      this._userPermService.getCurrentPermission((e) => {
        this._userPermission = e as UserPermisisonModel[];
      });
    }

    this._activatedRoute.queryParams.subscribe((data) => {
      this.selectedFeatureId = data.id ?? '';
      this.selectedFeatureLayerCode = data.layerCode ?? '';
      this.selectedFeatureLayerSubCode = data.layerSubCode ?? '';
      this._selectedLayerToEditor = {
        code: data.layerCode,
        subCode: data.layerSubCode,
      } as any;
      this._selectedLayerToUpdate = {
        code: data.layerCode,
        subCode: data.layerSubCode,
      } as any;
    });

    this.$toggleFooterSubjectEvent =
      this._pubSubService.onToggleFooterSubjectEvent
        .pipe(delay(500))
        .subscribe((data) => {
          this.handleRerenderMapAfterResizeBrowser();
        });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadFieldType();
    this._popupService.openPopup('groupBtnPopup');
    this.popupSubscription = this._popupService.popupStates$.subscribe(
      (states) => {
        this.isCollapsed = !this._popupService.isPopupOpen('groupBtnPopup');
      }
    );
    const currentState = this._router.getCurrentNavigation();
    this.state = currentState?.extras?.state;
  }

  ngAfterViewInit(): void {
    // this._registryView();
    // this._registryMap();
    // this._registryMapTool();
    // this._registryViewEvent();
    // this._registryMapEvent();
    this._getParamByCondition();
    // this._registryBaseLayer();
    // this._getListLayer();
    // this._loadDataByGroup();
    // this._registryFunctionLayer();
    // this._registryFunctionLayerEvent();
  }

  ngOnDestroy() {
    this.$toggleFooterSubjectEvent.unsubscribe();
    // this.$valueEmittedSubjectEvent.unsubscribe();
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

  private _registryMapTool() {
    const scaleLineHTMLElement = this._scaleLineElementRef
      ?.nativeElement as HTMLElement;
    const scaleLineControl =
      this._mapService.initScaleLine(scaleLineHTMLElement);
    this._map.addControl(scaleLineControl);

    const innerScaleLineHTMLElement =
      scaleLineHTMLElement.querySelector<HTMLElement>('.ol-scale-line-inner');
    this._mapService.setStyleScaleLine(innerScaleLineHTMLElement);

    this._userPosition = this._mapService.initTrackPosition(this._view);
  }

  private _registryViewEvent() {
    // this._view.on('change:resolution', (event) => {
    //   const extent = this._view.calculateExtent(this._map.getSize());
    //   const source = this._districtTileLayer.getSource();
    //   this._mapService.configureTilesOriginParam(
    //     source,
    //     extent,
    //     this._view.getZoom()
    //   );
    // });
  }

  private _registryMapEvent() {
    this._map.on('click', (event) => {
      const resolution = this._view.getResolution();
      const pixel = event.pixel;
      const featureLikes = this._map.getFeaturesAtPixel(pixel);
      const features = Array.from(new Set(featureLikes as Feature[]));
      if (!features?.length) return;

      const validFeatures = features.filter((feature) => {
        // Không đánh dấu lớp Quận/huyện
        const isDistrictFeature = this._districtVectorImageLayer
          .getSource()
          .hasFeature(feature);
        if (isDistrictFeature) return;

        // Không đánh dấu lớp Phường/xã
        const isWardFeature = this._wardVectorImageLayer
          .getSource()
          .hasFeature(feature);
        if (isWardFeature) return;

        // Không đánh dấu cho marker mới tạo
        const isDrawCreateFeature = this._drawCreateLayer
          .getSource()
          .hasFeature(feature);
        if (isDrawCreateFeature) return;

        // Không đánh dấu cho feature tìm kiếm
        const isDrawSearchFeature = this._drawSearchLayer
          .getSource()
          .hasFeature(feature);
        if (isDrawSearchFeature) return;

        return true;
      });

      // const validLayers = Array.from(
      //   new Set(
      //     validFeatures.map(
      //       (feature) =>
      //         feature.getId()?.toString()?.split('.')?.[0] ??
      //         feature
      //           .getProperties()
      //           ?.['features']?.[0]?.getId()
      //           ?.toString()
      //           ?.split('.')?.[0]
      //     )
      //   )
      // );

      for (const validFeature of validFeatures) {
        const features = validFeature.getProperties()['features'];
        if (!features?.length) continue;
        if (features?.length < 2) continue;

        const originFeature = features[0].getGeometry() as Point;
        const originCoordinates = originFeature?.getCoordinates();
        const isSame = features.every((feature, index) => {
          const point = feature.getGeometry() as Point;
          const from = turf.point(originCoordinates);
          const to = turf.point(point.getCoordinates());
          const options = { units: 'miles' as Units };

          const distance = turf.distance(from, to, options);
          return distance === 0;
        });

        if (isSame) {
          this.isSelectFeaturesPopup = true;
          this.selectedFeaturesOnMap = features;
          return;
        }
      }

      // if (validFeatures?.length > 1 && validLayers?.length > 1) {
      //   this.isSelectFeaturesPopup = true;
      //   this.selectedFeaturesOnMap = validFeatures;
      //   return;
      // }

      for (const validFeature of validFeatures) {
        const layer = this.listLayers.find((element) => {
          const codeOnDb =
            validFeature.getId()?.toString()?.split('.')?.[0] ??
            validFeature
              .getProperties()
              ?.['features']?.[0]?.getId()
              ?.toString()
              ?.split('.')?.[0];
          const hasFeature = element.codeOnDb === codeOnDb;
          return hasFeature;
        });

        if (!layer) continue;

        const maxResolution = layer.vectorImageLayer.getMaxResolution();
        if (resolution > maxResolution) continue;

        if (
          !validFeature.getId() &&
          validFeature.getProperties()?.['features']?.length > 1
        )
          continue;

        this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
        this._mapService.addFeature(
          this._singleHighlightLayer?.getSource(),
          validFeature
        );

        const dataId =
          validFeature.getProperties()?.['Id'] ??
          validFeature.getProperties()?.['features']?.[0]?.getProperties()?.[
            'Id'
          ];
        if (!dataId) continue;
        this._getDataSingleHighlightFeature(dataId, layer);

        break;
      }

      // for (const feature of features) {
      //   // Không đánh dấu lớp Quận/huyện
      //   const isDistrictFeature = this._districtVectorImageLayer
      //     .getSource()
      //     .hasFeature(feature);
      //   if (isDistrictFeature) continue;

      //   // Không đánh dấu lớp Phường/xã
      //   const isWardFeature = this._wardVectorImageLayer
      //     .getSource()
      //     .hasFeature(feature);
      //   if (isWardFeature) continue;

      //   // Không đánh dấu cho marker mới tạo
      //   const isDrawCreateFeature = this._drawCreateLayer
      //     .getSource()
      //     .hasFeature(feature);
      //   if (isDrawCreateFeature) continue;

      //   // Không đánh dấu cho feature tìm kiếm
      //   const isDrawSearchFeature = this._drawSearchLayer
      //     .getSource()
      //     .hasFeature(feature);
      //   if (isDrawSearchFeature) continue;

      //   const dataId = feature.getProperties()['Id'];
      //   if (!dataId) continue;

      //   const layer = this.listLayers.find((element) => {
      //     const source = element.vectorImageLayer?.getSource();
      //     if (!source) return;

      //     const hasFeature = source.hasFeature(feature);
      //     return hasFeature;
      //   });

      //   if (!layer) continue;

      //   const maxResolution = layer.vectorImageLayer.getMaxResolution();
      //   if (resolution > maxResolution) continue;

      //   this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
      //   this._mapService.addFeature(
      //     this._singleHighlightLayer?.getSource(),
      //     feature
      //   );

      //   this._getDataSingleHighlightFeature(dataId, layer);

      //   break;
      // }
    });

    // this._map.once('loadend', event => {
    //   // const extent = this._view.calculateExtent(this._map.getSize());
    //   // const source = this._districtTileLayer.getSource();
    //   // this.mapService.configureTilesOriginParam(source, extent);
    // });

    // this.$valueEmittedSubjectEvent = this.valueEmitted$.pipe(
    //   debounceTime(200),
    //   distinctUntilChanged((prev, curr) =>
    //     prev.oldValue[0] === curr.oldValue[0] &&
    //     prev.oldValue[1] === curr.oldValue[1])
    //   )
    // .subscribe(event => {
    //   this._map.updateSize();
    // });

    // this._map.on('change:size', event => {
    //   this.valueEmitter.next(event);
    // });
  }

  private _registryBaseLayer() {
    this._mapService.getWMTS((WMTSCapabilities) => {
      this._WMTSCapabilities = WMTSCapabilities;
      this._districtTileLayer = this._basicService.isActiveForVTU()
        ? this._mapService.initDistrictTileLayerByArcGisWMTSCapabilities(
            WMTSCapabilities,
            this.provinceId,
            this.domainId,
            this.bbox
          )
        : this._mapService.initDistrictTileLayerByWMTSCapabilities(
            WMTSCapabilities,
            this.provinceId,
            this.domainId,
            this.bbox
          );
      this._wardTileLayer =
        this._mapService.initWardTileLayerByWMTSCapabilities(
          WMTSCapabilities,
          this.provinceId,
          this.domainId,
          this.bbox
        );
      // const WMTSCapabilities = this.mapService.getArcGisWMTSCapabilities();
      // this._districtTileLayer = this.mapService.initDistrictTileLayerByArcGisWMTSCapabilities(WMTSCapabilities);
      // this._districtTileLayer = this.mapService.initDistrictTileLayer();
      // this._wardTileLayer = this.mapService.initWardTileLayerByWMTSCapabilities(WMTSCapabilities);
      // this._wardTileLayer = this.mapService.initWardTileLayer();

      this._districtVectorImageLayer =
        this._mapService.initDistrictVectorImageLayer(
          this.provinceId,
          this.domainId,
          this.bbox
        );
      this._wardVectorImageLayer = this._mapService.initWardVectorImageLayer(
        this.provinceId,
        this.domainId,
        this.bbox
      );

      this._map.addLayer(this._districtTileLayer);
      this._map.addLayer(this._wardTileLayer);
      this._map.addLayer(this._districtVectorImageLayer);
      this._map.addLayer(this._wardVectorImageLayer);
      this._loadDataByGroup();
    });
  }

  private _registryDataLayer() {
    if (!this.sortedListLayers) return;

    if (this._basicService.isActiveForLDG()) {
      const dataSource = this._mapService.initMultipleLayerImageWMSSourceByCode(
        [],
        this.provinceId,
        this.domainId
      );
      this._dataLayer = this._mapService.initImageLayer(dataSource);
    } else {
      const dataSource = this._mapService.initMultipleLayerTileWMSSourceByCode(
        [],
        this.provinceId,
        this.domainId
      );
      this._dataLayer = this._mapService.initTileLayer(dataSource);
    }

    // this.sortedListLayers.forEach(async (item) => {
    this.sortedListLayers.forEach((item) => {
      if (item?.status?.code !== StatusType.Show) return;
      // if (
      //   !(await this._userPermService.checkPermission(
      //     item,
      //     PermissionType.view
      //   ))
      // )
      //   return;

      const vectorSource = this._mapService.initVectorSourceByCode(
        item.codeOnDb,
        this.provinceId,
        this.domainId
      );
      const vectorImageLayer =
        this._mapService.initVectorImageLayer(vectorSource);
      vectorSource.once('featuresloadend', (event) => {
        if (item.shapeType === DrawType.Point)
          vectorImageLayer.setVisible(false);
        vectorImageLayer.setMaxResolution(this._dataLayer.getMaxResolution());

        if (!this.selectedFeatureId || !this.selectedFeatureLayerCode) return;

        const result = event.features.find(
          (feature) =>
            feature.getId()?.toString()?.split('.')?.[1] ===
            this.selectedFeatureId
        );
        if (!result) return;

        this._zoomToFeatureByUrl();
      });

      vectorSource.once('featuresloadend', (event) => {
        this.triggerCreateEvent();
      });
      // this._map.addLayer(vectorImageLayer);
      item.vectorImageLayer = vectorImageLayer;
    });

    this._map.addLayer(this._dataLayer);
  }

  private _registryFunctionLayer() {
    this._userPositionLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_USER_POSITION_LAYER_STYLE
    );
    this._multiHighlightLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_MULTI_HIGHLIGHT_LAYER_STYLE
    );
    this._singleHighlightLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE
    );
    this._singleHighlightClusterLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE
    );
    this._singleHighlightLogLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LOG_LAYER_STYLE
    );
    this._multiReviewImportFeatureLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_LAYER_STYLE
    );
    this._drawCreateLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_LAYER_STYLE
    );
    this._drawSearchLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.DEFAULT_DRAW_LAYER_STYLE
    );
    this._singleHighlightModifyLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.STYLE_SINGLE_HIGHLIGHT_MODIFY_FEATURE
    );
    this._measureLineLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.STYLE_MEASURE_FEATURE
    );
    this._measurePolygonLayer = this._mapService.initVectorLayer(
      new VectorSource(),
      StyleConstant.STYLE_MEASURE_FEATURE
    );
    this._modifyLayer = this._mapService.initVectorLayer(new VectorSource());

    this._map.addLayer(this._userPositionLayer);
    this._map.addLayer(this._multiHighlightLayer);
    this._map.addLayer(this._singleHighlightLayer);
    this._map.addLayer(this._singleHighlightClusterLayer);
    this._map.addLayer(this._singleHighlightLogLayer);
    this._map.addLayer(this._multiReviewImportFeatureLayer);
    this._map.addLayer(this._drawCreateLayer);
    this._map.addLayer(this._drawSearchLayer);
    this._map.addLayer(this._singleHighlightModifyLayer);
    this._map.addLayer(this._measureLineLayer);
    this._map.addLayer(this._measurePolygonLayer);
    this._map.addLayer(this._modifyLayer);

    this._mapClusterService.configClusterLayer(this.provinceId, this.domainId);
    this._dataClusterSource = this._mapClusterService.importClusterLayerToMap(
      this._map
    );
    this._mapClusterService.setEventForMap(this._map);
  }

  private _registryFunctionLayerEvent() {
    this._userPosition.on('change:tracking', (event) => {
      const geolocation = event.target;
      const tracking = geolocation.getTracking();
      if (tracking) {
        geolocation.once('change:accuracyGeometry', (event) => {
          const geolocation = event.target;
          const coordinates = geolocation.getPosition();
          if (!coordinates) return;

          const positionFeature = this._mapService.initFeature(
            new Point(coordinates)
          );
          const projection = this._userPosition.getProjection().getCode();
          const maxResolution = this._userPositionLayer.getMaxResolution();
          const zoom = this._view.getZoomForResolution(maxResolution);
          this._mapService.addFeature(
            this._userPositionLayer?.getSource(),
            positionFeature
          );
          this._mapService.goTo(
            this._view,
            coordinates,
            Math.ceil(zoom),
            projection
          );
        });
      } else {
        this._mapService.removeFeature(this._userPositionLayer?.getSource());
      }
    });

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

    this._singleHighlightLayer
      .getSource()
      .on(['removefeature', 'clear'], (event) => {
        const features = this._singleHighlightLayer.getSource().getFeatures();
        if (features?.length > 1) return;
        this._singleHighlightClusterLayer.getSource().clear();
      });

    this._singleHighlightClusterLayer.getSource().on('addfeature', (event) => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp singleHighlightLayer là 1
      const features = this._singleHighlightClusterLayer
        .getSource()
        .getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          this._singleHighlightClusterLayer.getSource().removeFeature(element);
        });
      }
    });

    this._singleHighlightLogLayer.getSource().on('addfeature', (event) => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp singleHighlightLayer là 1
      const features = this._singleHighlightLogLayer.getSource().getFeatures();
      if (features?.length > 1) {
        features.forEach((element) => {
          if (element === feature) return;
          this._singleHighlightLogLayer.getSource().removeFeature(element);
        });
      }
    });
  }

  //#endregion

  //#region Event

  //#region Event (Change base map type)

  handleChangeBasemapType($event) {
    this.basemapType = $event as BasemapType;
    if (!this.basemapType) return;
    this._mapService.changeBaseLayer(this.basemapType);
  }

  //#endregion

  //#region Event (List Layer Widget)

  handleToggleLayer($event) {
    const type = $event.type;
    const isVisible = $event.checked;
    const data = $event.data;
    if (type === 'single') {
      const item = data?.length ? data[0] : undefined;
      const layer = this.sortedListLayers.find(
        (layer) => layer.code === item?.code && layer.subCode === item?.subCode
      );
      if (!layer) return;

      this._mapService.toggleLayer(
        this._map,
        layer.vectorImageLayer,
        isVisible
      );

      const listLayerCode = this.sortedListLayers.map(
        (element) => element.codeOnDb
      );
      if (layer.shapeType !== DrawType.Point)
        this._mapService.toggleTileLayer(
          this._dataLayer,
          isVisible,
          layer.codeOnDb,
          listLayerCode
        );

      if (!isVisible) {
        const features = layer.vectorImageLayer.getSource().getFeatures();
        features.forEach((feature) => {
          const featureId = feature.getId();
          this._mapService.removeFeature(
            this._singleHighlightLayer?.getSource(),
            featureId
          );
        });
      }
    } else if (type === 'multiple') {
      const listLayerCode = data.map((element) => element.codeOnDb);
      this._mapService.toggleListTileLayer(
        this._dataLayer,
        isVisible,
        listLayerCode
      );

      this.sortedListLayers?.forEach((layer) => {
        this._mapService.toggleLayer(this._map, layer.vectorImageLayer, false);
        const layerCodeOnDb = this._singleHighlightLayer
          ?.getSource()
          ?.getFeatures()?.[0]
          ?.getId()
          ?.toString()
          ?.split('.')?.[0];
        if (layer.codeOnDb === layerCodeOnDb && !isVisible) {
          this._mapService.removeFeature(
            this._singleHighlightLayer?.getSource()
          );
        }
      });

      data?.forEach((element) => {
        const layer = this.sortedListLayers.find(
          (layer) =>
            layer.code === element.code && layer.subCode === element.subCode
        );
        if (!layer) return;

        this._mapService.toggleLayer(this._map, layer.vectorImageLayer, true);
      });
    } else if (type === 'all') {
      const listLayerCode = data
        .filter((element) => element.shapeType !== DrawType.Point)
        .map((element) => element.codeOnDb);
      this._mapService.toggleListTileLayer(
        this._dataLayer,
        isVisible,
        listLayerCode
      );

      data?.forEach((element) => {
        const layer = this.sortedListLayers.find(
          (layer) =>
            layer.code === element.code && layer.subCode === element.subCode
        );
        if (!layer) return;

        this._mapService.toggleLayer(
          this._map,
          layer.vectorImageLayer,
          isVisible
        );
      });

      if (!isVisible) {
        this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
      }
    }
  }

  handleZoomToLayer($event) {
    const data = $event as LayerListModel;
    if (!data) return;

    const layer = this.sortedListLayers.find(
      (layer) => layer.code === data?.code && layer.subCode === data?.subCode
    );
    if (!layer) return;

    const features = layer.vectorImageLayer.getSource().getFeatures();
    if (!features?.length) {
      const errorMessage = this._translateService.instant(
        'map-layer-list-no-marker'
      );
      this._toastrService.warning(errorMessage);
      return;
    }

    const feature = features[0];
    const geometry = feature.getGeometry();

    if (geometry instanceof Point) {
      const coordinates = geometry.getCoordinates();
      const resolution = this.DEFAULT_ZOOM_RESOLUTION;
      const zoom = this._view.getZoomForResolution(resolution);
      this._mapService.goTo(this._view, coordinates, Math.ceil(zoom));
    }

    if (geometry instanceof Polygon) {
      const extent = geometry.getExtent();
      const center = this._mapService.getCenterCoordinateOfPolygon(geometry);
      const resolution = this._view.getResolutionForExtent(extent);
      const zoom = this._view.getZoomForResolution(resolution);
      this._mapService.goTo(this._view, center, Math.ceil(zoom) - 1);
    }
  }

  handleOpenSummaryModal($event) {
    const layer = $event as LayerListModel;
    if (!layer) return;

    this._openPopupSummary(layer.name, layer.code, layer.subCode, null);
  }

  //#endregion

  //#region Event (Search Widget)

  handleSelectLayerSearch($event) {
    const { code, subCode, type } = $event;
    this.selectedLayerFieldsSearch = [];
    this._abortAllEvent();
    this._getLayerFields(code, subCode, true, type);
  }

  handleDrawSearch($event) {
    const { layer, shapeType, radius } = $event;
    this._circleRadius = radius;
    if (!layer || !shapeType) return;

    this._abortAllEvent();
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
        this._drawSearch = this._mapService.initDrawInteraction(
          drawSearchSource,
          shapeType
        );
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawend', (event) => {
          const feature = event.feature;

          const features = this._mapService.getIntersectFeature(
            layerSource,
            feature
          );
          multiHighlightSource.addFeatures(features);

          const listDataId = features.map((element) => element.get('Id'));
          this._getDataMultiHighlightFeature(listDataId, layer);

          this._map.removeInteraction(this._drawSearch);
        });
        break;

      case DrawType.CircleRadius:
        this._drawSearch = this._mapService.initDrawInteraction(
          drawSearchSource,
          shapeType
        );
        this._map.addInteraction(this._drawSearch);
        this._drawSearch.on('drawstart', (event) => {
          const feature = event.feature;
          const geometry = feature.getGeometry();
          const circle = geometry as Circle;
          if (this._centerCircleRadius)
            circle.setCenter(this._centerCircleRadius);
          circle.setRadius(this._circleRadius);

          const features = this._mapService.getIntersectFeature(
            layerSource,
            feature
          );
          multiHighlightSource.addFeatures(features);

          const listDataId = features.map((element) => element.get('Id'));
          this._getDataMultiHighlightFeature(listDataId, layer);

          this._drawSearch.finishDrawing();
        });

        this._drawSearch.on('drawend', (event) => {
          const geometry = event.feature.getGeometry();
          const circle = geometry as Circle;
          this._centerCircleRadius = circle.getCenter();
          this._map.removeInteraction(this._drawSearch);
          return;
        });
        break;

      case DrawType.CircleChangeRadius:
        if (!this._centerCircleRadius) break;
        const circle = this._mapService.initCircleGeometry(
          this._centerCircleRadius,
          radius
        );

        const feature = this._mapService.initFeature(
          new Point(this._centerCircleRadius)
        );
        feature.setGeometry(circle);

        this._drawSearchLayer.getSource().addFeature(feature);

        const features = this._mapService.getIntersectFeature(
          layerSource,
          feature
        );
        multiHighlightSource.addFeatures(features);

        const listDataId = features.map((element) => element.get('Id'));
        this._getDataMultiHighlightFeature(listDataId, layer);
        break;

      default:
        this._mapService.clearInteractionsByType(this._map, this._drawSearch);
        break;
    }
  }

  handleClearDrawSearch($event) {
    if (!this._drawSearch) return;

    this._abortDrawSearchEvent();
    this._drawSearch = undefined;
  }

  handleRefreshDrawSearch($event) {
    if (!this._drawSearch) return;

    this._abortDrawSearchEvent();
    this._centerCircleRadius = undefined;
    this._map.addInteraction(this._drawSearch);
  }

  handleExportDataDrawSearchToExcel($event) {
    const { data, layer } = $event;

    const searchLayer = {
      code: layer.code,
      subCode: layer.subCode,
      name: layer.name,
    } as LayerEditorModel;

    if (!data?.length) return;

    const listDataId = data.map(
      (element) =>
        element?.id ?? element?.Id ?? element?.id?.value ?? element?.Id?.value
    );
    this._exportDataDrawSearchToExcel(listDataId, searchLayer, layer.type);
  }

  handleExportDataAttributeSearchToExcel($event) {
    const { searchKey, layer } = $event;
    if (!layer) return;

    this._exportDataAttributeSearchToExcel(searchKey, layer, layer.type);
  }

  //#endregion

  //#region Event (Editor Widget)

  handleSubmitEditorWidget($event) {
    const data = $event as MapClickedModel;
    if (!data) return;

    const shape = data?.shape;
    if (!shape) return;

    const { type, coordinates } = shape;

    this._coordinateData = {
      shape: {
        coordinates: coordinates,
        type: type,
      },
      district: data.district,
      ward: data.ward,
    };

    this._openPopupCreateFeature(this._selectedLayerToEditor);
  }

  handleRefreshEditorWidget() {
    this.handleSelectLayerEditor({
      mode: EditorWidgetConfig.mode.handmade,
      data: this._selectedLayerToEditor,
    });
    this._map.addInteraction(this._drawCreate);
  }

  handleCancelEditorWidget() {
    this._abortDrawCreateEvent();
    this._abortReviewImportFeatureEvent();
    this._drawCreate = undefined;
  }

  handleSubmitImportExcelEditorWidget($event) {
    const dataSubmit = $event;
    if (!dataSubmit) return;

    const selectedLayer = dataSubmit.selectedLayer as LayerListModel;
    const { excelFileData, fileUpload, callback } = dataSubmit;
    if (!selectedLayer || !excelFileData || !fileUpload) return;

    const formData = new FormData();
    formData.append('file', fileUpload);

    this._importExcel(selectedLayer, excelFileData, formData, callback);
  }

  handleReviewImportExcelEditorWidget($event) {
    this._abortAllEvent();

    const { type, data } = $event;
    const features = data.map((element) => {
      const shapeCoords = element.ShapeCoords;
      if (shapeCoords) {
        if (type === DrawType.Point) {
          const coordStrArr = shapeCoords.split(',');
          const coordinate = [
            parseFloat(coordStrArr[0]),
            parseFloat(coordStrArr[1]),
          ];
          const point = this._mapService.initFeature(new Point(coordinate));
          return point;
        }
        if (type === DrawType.Polygon) {
          const coordStrArr = shapeCoords.split(';');
          const coordinates = [];
          for (const coordStr of coordStrArr) {
            const coord = coordStr.split(',');
            const coordinate = [parseFloat(coord[0]), parseFloat(coord[1])];
            coordinates.push(coordinate);
          }
          const polygon = this._mapService.initFeature(
            new Polygon([coordinates])
          );
          return polygon;
        }
      }

      const shape = element.Shape;
      if (shape) {
        const coordinates = this._basicService.getDynamicArrayGeoValue(shape);
        if (type === DrawType.Point) {
          const point = this._mapService.initFeature(new Point(coordinates));
          return point;
        }
        if (type === DrawType.Polygon) {
          const polygon = this._mapService.initFeature(
            new Polygon([coordinates])
          );
          return polygon;
        }
      }
    });
    this._multiReviewImportFeatureLayer.getSource().clear();
    this._multiReviewImportFeatureLayer.getSource().addFeatures(features);
  }

  handleSubmitInputCoordinateEditorWidget($event) {
    if (!$event) return;
    const coordinate = $event;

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

    this._coordinateData = {
      shape: {
        type: this._selectedLayerToEditor.shapeType,
        coordinates: coordinate,
      },
      district: districtProperties,
      ward: wardProperties,
    };

    // Kiểm tra ngoài tỉnh
    if (!districtProperties || !wardProperties) {
      this._coordinateData.error = 'editor-widget-add_feature_error';
    }

    // Kiểm tra điểm/vùng trùng nhau
    const messageError = this._checkIntersectFeature(
      this._selectedLayerToEditor.vectorImageLayer.getSource(),
      DrawType.Point,
      coordinate
    );
    if (messageError) {
      this._coordinateData.error = messageError;
    }

    this._mapService.clearInteractionsByType(this._map, this._drawCreate);

    const point = this._mapService.initFeature(new Point(coordinate));
    this._drawCreateLayer.getSource().addFeature(point);

    const maxResolution = this._drawCreateLayer.getMaxResolution();
    const zoom = this._view.getZoomForResolution(maxResolution);
    this._mapService.goTo(this._view, coordinate, Math.ceil(zoom));

    this._editorWidgetComponent.subscribeDrawEnd(this._coordinateData);
  }

  handleSelectLayerEditor($event) {
    this._popupEditorComponent.close();
    this._popupEditorDynamicComponent.close();

    this._abortAllEvent();

    const mode = $event.mode;
    if (!mode) return;

    this._selectedLayerToEditor = $event.data;
    this._getLayerFields(
      this._selectedLayerToEditor.code,
      this._selectedLayerToEditor.subCode,
      false,
      this._selectedLayerToEditor.type
    );

    if (mode == EditorWidgetConfig.mode.handmade) {
      const drawSource = this._drawCreateLayer.getSource();
      const shapeType = this._selectedLayerToEditor.shapeType;
      const modelType = this._selectedLayerToEditor.type;
      if (shapeType === DrawType.Point) {
        this._drawCreate = this._mapService.initDrawInteraction(
          drawSource,
          shapeType
        );
        this._map.addInteraction(this._drawCreate);

        this._drawCreate.on('drawend', (event) => {
          const geometry = event.feature.getGeometry();
          const point = geometry as Point;
          const coordinate = point.getCoordinates();
          const maxResolution = this.DEFAULT_ZOOM_RESOLUTION;
          const zoom = this._view.getZoomForResolution(maxResolution);
          this._mapService.goTo(this._view, coordinate, Math.ceil(zoom));

          const districtVectorImageSource =
            this._districtVectorImageLayer.getSource();
          const wardVectorImageSource = this._wardVectorImageLayer.getSource();
          const districtProperties =
            this._mapService.getDistrictPropertiesFeature(
              districtVectorImageSource,
              coordinate
            );
          const wardProperties = this._mapService.getWardPropertiesFeature(
            wardVectorImageSource,
            coordinate
          );

          const result: MapClickedModel = {
            district: districtProperties,
            ward: wardProperties,
            shape: {
              type: shapeType,
              coordinates: coordinate,
            },
          };

          // Kiểm tra ngoài tỉnh
          if (!districtProperties || !wardProperties) {
            result.error = 'editor-widget-add_feature_error';
          }

          // // Kiểm tra quyền khu vực
          // const hasPermission = this._basicService.listPermissionArea.some(
          //   (permissionArea) =>
          //     permissionArea.district?.code === districtProperties?.code
          // );
          // if (!this._isAdmin && !hasPermission) {
          //   result.error = 'editor-widget-add_feature_error-no_permission';
          // }

          // Kiểm tra điểm/vùng trùng nhau
          const messageError = this._checkIntersectFeature(
            this._selectedLayerToEditor?.vectorImageLayer?.getSource(),
            shapeType,
            coordinate
          );
          if (messageError) {
            result.error = messageError;
          }

          this._editorWidgetComponent.subscribeDrawEnd(result);

          this._map.removeInteraction(this._drawCreate);
        });
      }
      if (shapeType === DrawType.Polygon) {
        this._drawCreate = this._mapService.initDrawInteraction(
          drawSource,
          shapeType
        );
        this._map.addInteraction(this._drawCreate);

        this._drawCreate.on('drawend', (event) => {
          const geometry = event.feature.getGeometry();
          const polygon = geometry as Polygon;
          const coordinatesArray = polygon.getCoordinates();
          const extent = polygon.getExtent();
          const resolution = this._view.getResolutionForExtent(extent);
          const zoom = this._view.getZoomForResolution(resolution);
          const centerCoordinate =
            this._mapService.getCenterCoordinateOfPolygon(polygon);
          this._mapService.goTo(
            this._view,
            centerCoordinate,
            Math.ceil(zoom) - 1
          );

          const result: MapClickedModel = {
            district: null,
            ward: null,
            shape: {
              type: this._selectedLayerToEditor.shapeType,
              coordinates: coordinatesArray,
            },
          };

          const coordinatesWGS84 = coordinatesArray?.map((subCoordinates) => {
            const result = subCoordinates.map((coordinate) =>
              this._mapService.transformCoordinate(
                coordinate,
                SRID.VN2000.project,
                SRID.WGS84.project
              )
            );
            return result;
          });

          // Kiểm tra ngoài tỉnh
          const districtFeatures = this._districtVectorImageLayer
            .getSource()
            .getFeaturesInExtent(extent);
          if (districtFeatures?.length > 0) {
            const unionDistrictPolygon = districtFeatures.map(
              (districtFeature) => districtFeature.getGeometry() as Polygon
            );
            const unionDistrictFeature =
              this._mapService.unionPolygon(unionDistrictPolygon);
            let parentPolygon: Polygon;

            if (unionDistrictFeature.getType() === 'MultiPolygon') {
              const parentMultiPolygon = unionDistrictFeature as MultiPolygon;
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
              parentPolygon = unionDistrictFeature as Polygon;
            }

            const isFeatureInsideDistrict =
              this._mapService.isPolygonWithinPolygon(polygon, parentPolygon);
            const isFeatureIntersectDistrict =
              this._mapService.isPolygonIntersectPolygon(
                polygon,
                parentPolygon
              );
            if (!(isFeatureInsideDistrict && !isFeatureIntersectDistrict)) {
              result.error = 'editor-widget-add_feature_error';
            }
          } else {
            result.error = 'editor-widget-add_feature_error';
          }

          // // Kiểm tra quyền khu vực
          // if (!this._isAdmin) {
          //   const permissionDistrictFeatures = this._districtVectorImageLayer
          //     .getSource()
          //     .getFeaturesInExtent(extent)
          //     .filter((feature) =>
          //       this._basicService.listPermissionArea.some(
          //         (permissionArea) =>
          //           permissionArea.district?.code ===
          //           feature.getProperties()?.['Code']
          //       )
          //     );
          //   if (permissionDistrictFeatures?.length > 0) {
          //     const unionDistrictPolygon = permissionDistrictFeatures.map(
          //       (districtFeature) => districtFeature.getGeometry() as Polygon
          //     );
          //     const unionDistrictFeature =
          //       this._mapService.unionPolygon(unionDistrictPolygon);
          //     let parentPolygon: Polygon;

          //     if (unionDistrictFeature.getType() === 'MultiPolygon') {
          //       const parentMultiPolygon = unionDistrictFeature as MultiPolygon;
          //       const parentPolygonCoordinates = parentMultiPolygon
          //         .getCoordinates()
          //         .sort((a, b) =>
          //           a[0].length > b[0].length
          //             ? -1
          //             : a[0].length < b[0].length
          //             ? 1
          //             : 0
          //         )[0];
          //       parentPolygon = new Polygon(parentPolygonCoordinates);
          //     } else {
          //       parentPolygon = unionDistrictFeature as Polygon;
          //     }

          //     const isFeatureInsideDistrict =
          //       this._mapService.isPolygonWithinPolygon(polygon, parentPolygon);
          //     const isFeatureIntersectDistrict =
          //       this._mapService.isPolygonIntersectPolygon(
          //         polygon,
          //         parentPolygon
          //       );
          //     if (!(isFeatureInsideDistrict && !isFeatureIntersectDistrict)) {
          //       result.error = 'editor-widget-add_feature_error-no_permission';
          //     }
          //   } else {
          //     result.error = 'editor-widget-add_feature_error-no_permission';
          //   }
          // }

          // Kiểm tra vẽ hình phức tạp
          if (coordinatesWGS84?.length > 0) {
            const isComplex = MapLib.checkComplexPolygon(coordinatesWGS84[0]);
            if (isComplex) {
              result.error = 'editor-widget-error_polygon_complex';
            }
          }

          // Kiểm tra điểm/vùng trùng nhau
          const messageError = this._checkIntersectFeature(
            this._selectedLayerToEditor?.vectorImageLayer?.getSource(),
            shapeType,
            coordinatesArray
          );
          if (messageError) {
            result.error = messageError;
          }

          this._editorWidgetComponent.subscribeDrawEnd(result);

          this._map.removeInteraction(this._drawCreate);
        });
      }
      if (shapeType === DrawType.LineString) {
        if (modelType === ModelType.Dynamic) {
          this._drawCreate = this._mapService.initDrawInteraction(
            drawSource,
            shapeType
          );
          this._map.addInteraction(this._drawCreate);

          this._drawCreate.on('drawend', (event) => {
            const geometry = event.feature.getGeometry();
            const lineString = geometry as LineString;
            const coordinatesArray = lineString.getCoordinates();
            const extent = lineString.getExtent();
            const resolution = this._view.getResolutionForExtent(extent);
            const zoom = this._view.getZoomForResolution(resolution);
            const centerCoordinate =
              this._mapService.getCenterCoordinate(extent);
            this._mapService.goTo(
              this._view,
              centerCoordinate,
              Math.ceil(zoom) - 1
            );

            const result: MapClickedModel = {
              district: null,
              ward: null,
              shape: {
                type: this._selectedLayerToEditor.shapeType,
                coordinates: coordinatesArray,
              },
            };

            const coordinatesWGS84 = coordinatesArray?.map((subCoordinates) => {
              const result = this._mapService.transformCoordinate(
                subCoordinates,
                SRID.VN2000.project,
                SRID.WGS84.project
              );
              return result;
            });

            // Kiểm tra ngoài tỉnh
            const districtFeatures = this._districtVectorImageLayer
              .getSource()
              .getFeaturesInExtent(extent);
            if (districtFeatures?.length > 0) {
              const unionDistrictPolygon = districtFeatures.map(
                (districtFeature) => districtFeature.getGeometry() as Polygon
              );
              const unionDistrictFeature =
                this._mapService.unionPolygon(unionDistrictPolygon);
              let parentPolygon: Polygon;

              if (unionDistrictFeature.getType() === 'MultiPolygon') {
                const parentMultiPolygon = unionDistrictFeature as MultiPolygon;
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
                parentPolygon = unionDistrictFeature as Polygon;
              }

              const isFeatureInsideDistrict =
                this._mapService.isLineStringWithinPolygon(
                  lineString,
                  parentPolygon
                );
              const isFeatureIntersectDistrict =
                this._mapService.isLineStringIntersectPolygon(
                  lineString,
                  parentPolygon
                );
              if (!(isFeatureInsideDistrict && !isFeatureIntersectDistrict)) {
                result.error = 'editor-widget-add_feature_error';
              }
            } else {
              result.error = 'editor-widget-add_feature_error';
            }

            // // Kiểm tra quyền khu vực
            // if (!this._isAdmin) {
            //   const permissionDistrictFeatures = this._districtVectorImageLayer
            //     .getSource()
            //     .getFeaturesInExtent(extent)
            //     .filter((feature) =>
            //       this._basicService.listPermissionArea.some(
            //         (permissionArea) =>
            //           permissionArea.district?.code ===
            //           feature.getProperties()?.['Code']
            //       )
            //     );
            //   if (permissionDistrictFeatures?.length > 0) {
            //     const unionDistrictPolygon = permissionDistrictFeatures.map(
            //       (districtFeature) => districtFeature.getGeometry() as Polygon
            //     );
            //     const unionDistrictFeature =
            //       this._mapService.unionPolygon(unionDistrictPolygon);
            //     let parentPolygon: Polygon;

            //     if (unionDistrictFeature.getType() === 'MultiPolygon') {
            //       const parentMultiPolygon =
            //         unionDistrictFeature as MultiPolygon;
            //       const parentPolygonCoordinates = parentMultiPolygon
            //         .getCoordinates()
            //         .sort((a, b) =>
            //           a[0].length > b[0].length
            //             ? -1
            //             : a[0].length < b[0].length
            //             ? 1
            //             : 0
            //         )[0];
            //       parentPolygon = new Polygon(parentPolygonCoordinates);
            //     } else {
            //       parentPolygon = unionDistrictFeature as Polygon;
            //     }

            //     const isFeatureInsideDistrict =
            //       this._mapService.isLineStringWithinPolygon(
            //         lineString,
            //         parentPolygon
            //       );
            //     const isFeatureIntersectDistrict =
            //       this._mapService.isLineStringIntersectPolygon(
            //         lineString,
            //         parentPolygon
            //       );
            //     if (!(isFeatureInsideDistrict && !isFeatureIntersectDistrict)) {
            //       result.error =
            //         'editor-widget-add_feature_error-no_permission';
            //     }
            //   } else {
            //     result.error = 'editor-widget-add_feature_error-no_permission';
            //   }
            // }

            // Kiểm tra vẽ hình phức tạp
            if (coordinatesWGS84?.length > 0) {
              const isComplex = MapLib.checkComplexPolygon(coordinatesWGS84);
              if (isComplex) {
                result.error = 'editor-widget-error_polygon_complex';
              }
            }

            // Kiểm tra điểm/vùng trùng nhau
            const messageError = this._checkIntersectFeature(
              this._selectedLayerToEditor?.vectorImageLayer?.getSource(),
              shapeType,
              coordinatesArray
            );
            if (messageError) {
              result.error = messageError;
            }

            this._editorWidgetComponent.subscribeDrawEnd(result);

            this._map.removeInteraction(this._drawCreate);
          });

          return;
        }

        this._openPopupCreateFeature(this._selectedLayerToEditor);
      }
    }
  }

  //#endregion

  //#region Event (Popup)

  handleOpenPopupUpdateFeature($event) {
    this._mapService.clearInteractionsByType(this._map, this._drawSearch);
    this._drawSearchLayer.getSource().clear();
    this._multiHighlightLayer.getSource().clear();

    this._selectedLayerToUpdate = $event.layer as LayerListModel;
    const data = $event.data;
    const size = $event.size;
    const modelType = this._selectedLayerToUpdate.type;
    this._getLayerFields(
      this._selectedLayerToUpdate.code,
      this._selectedLayerToUpdate.subCode,
      false,
      modelType,
      (fields) => {
        modelType === ModelType.Dynamic
          ? this._popupEditorDynamicComponent.open(
              this._selectedLayerToUpdate,
              fields,
              size,
              data
            )
          : this._popupEditorComponent?.open(
              this._selectedLayerToUpdate,
              fields,
              size,
              data
            );

        const coordinates =
          modelType === ModelType.Dynamic
            ? this._basicService.getDynamicArrayGeoValue(data.Shape)
            : data.shape.coordinates;
        this._popupEditorComponent?.setCoordinatesFeature(coordinates);
        this._popupEditorDynamicComponent?.setCoordinatesFeature(coordinates);
      }
    );

    const features = this._singleHighlightLayer?.getSource()?.getFeatures();
    if (!features?.length) return;

    const modifyFeatures = features?.[0]?.getProperties()?.['features'];

    const modifyFeature = !modifyFeatures?.length
      ? features?.[0]
      : modifyFeatures?.[0];
    const modifyFeatureId = modifyFeature?.getId()?.toString();
    const layerCode = modifyFeatureId.split('.')?.length
      ? modifyFeatureId.split('.')[0]
      : undefined;
    const layer = this.listLayers.find(
      (element) => element.codeOnDb === layerCode
    );
    if (!layer) return;

    this._mapService.addFeature(
      this._singleHighlightModifyLayer?.getSource(),
      modifyFeature
    );
    this._mapService.modifyFeature(
      this._modifyLayer?.getSource(),
      modifyFeature,
      layer.iconUrl
    );

    if (this._selectedLayerToUpdate.shapeType === DrawType.Point) {
      this._modify = this._mapService.initModifyInteraction(this._modifyLayer);
      this._modify.on('modifyend', (event) => {
        const features = event.features?.getArray();
        const activeFeature = features?.length ? features[0] : undefined;
        if (!activeFeature) return;

        const geometry = activeFeature.getGeometry();
        const point = geometry as Point;
        const coordinates = point.getCoordinates();

        this._popupEditorComponent?.setCoordinatesFeature(coordinates);
        this._popupEditorDynamicComponent?.setCoordinatesFeature(coordinates);
      });
      this._map.addInteraction(this._modify);
    }
  }

  handleSubmitPopupCreate($event) {
    const data = $event;
    const obj = this._dataProcessingForActionObj(data);
    obj['baseEntId'] = this.state?.data?.baseEntId;

    const shape = this._coordinateData?.shape;
    if (this._selectedLayerToEditor.type === ModelType.Dynamic) {
      //create shape
      const value = this._basicService.getDynamicStringGeoValue(
        shape.coordinates,
        shape.type
      );
      obj['Shape'] = value;
      //create dist/ward
      if (this._selectedLayerToEditor.shapeType === DrawType.Point) {
        obj['District'] = this._coordinateData.district;
        obj['Ward'] = this._coordinateData.ward;
      }
    } else {
      //create shape
      obj['shape'] = shape ?? obj['shape'];
      //create dist/ward
      if (this._selectedLayerToEditor.shapeType === DrawType.Point) {
        obj['district'] = this._coordinateData.district;
        obj['ward'] = this._coordinateData.ward;
      } else if (
        this._selectedLayerToEditor.shapeType === DrawType.LineString
      ) {
        if (!obj['shape'])
          obj['shape'] = {
            type: this._selectedLayerToEditor.shapeType,
          };
      }
    }

    this._addFeature(obj);
  }

  handleSavePopupUpdate($event) {
    const data = $event.data;
    const obj = this._dataProcessingForActionObj(data) as any;

    const shape = obj?.shape ?? obj?.Shape;
    const shapeType =
      shape?.type ?? shape?.startsWith('POINT(')
        ? DrawType.Point
        : shape?.startsWith('POLYGON(')
        ? DrawType.Polygon
        : '';
    const coordinates =
      shape?.coordinates ?? this._basicService.getDynamicArrayGeoValue(shape);

    if (this._selectedLayerToUpdate.shapeType === DrawType.Point) {
      // Kiểm tra điểm/vùng trùng nhau
      const messageError = this._checkIntersectFeature(
        this._selectedLayerToUpdate?.vectorImageLayer?.getSource(),
        shapeType,
        coordinates
      );
      if (messageError) {
        this._toastrService.error(this._translateService.instant(messageError));
        return;
      }
    }

    if (coordinates) {
      const districtVectorImageSource =
        this._districtVectorImageLayer.getSource();
      const wardVectorImageSource = this._wardVectorImageLayer.getSource();
      const districtProperties = this._mapService.getDistrictPropertiesFeature(
        districtVectorImageSource,
        coordinates
      );
      const wardProperties = this._mapService.getWardPropertiesFeature(
        wardVectorImageSource,
        coordinates
      );

      if (
        this._selectedLayerToUpdate.shapeType !== DrawType.LineString &&
        this._selectedLayerToUpdate.type !== ModelType.Dynamic &&
        (!districtProperties || !wardProperties)
      ) {
        this._toastrService.error(
          this._translateService
            .instant('editor-widget-add_feature_error')
            .replace('{provinceName}', this._PROVINCE_NAME)
        );
        return;
      }

      if (this._selectedLayerToEditor.type === ModelType.Dynamic) {
        obj.District = districtProperties;
        obj.Ward = wardProperties;
      } else {
        obj.district = districtProperties;
        obj.ward = wardProperties;
      }
    }

    this._updateFeature(this._selectedLayerToUpdate, $event.id, obj);
  }

  handleDeleteFeature($event) {
    this._pubSubService.onChangeGISValue($event);

    this._basicService.setParamsURL({});

    const layerCode = $event.code;
    const layerSubCode = $event.subCode;

    this._searchWidgetComponent?.refreshDataSearch();

    const feature = this._singleHighlightLayer.getSource().getFeatures()[0];
    const geometry = feature.getGeometry();
    const extent = geometry.getExtent();
    this._mapService.reloadTileByExtent(
      this._view,
      this._dataLayer.getSource(),
      extent,
      geometry.getType() as DrawType
    );
    this._mapClusterService.refreshClusterSource();
    this._zoomToFeatureByExtent(extent);

    const layer = this.listLayers.find(
      (element) =>
        element.code === layerCode && element.subCode === layerSubCode
    );
    layer?.vectorImageLayer?.getSource()?.refresh();
  }

  handleClosePopupData() {
    this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
    this._basicService.setParamsURL({});
  }

  handleClosePopupUpdate() {
    this._map.removeInteraction(this._modify);
    this._modify = undefined;

    this._mapService.removeFeature(
      this._singleHighlightModifyLayer?.getSource()
    );
    this._mapService.removeFeature(this._modifyLayer?.getSource());
  }

  //#endregion

  //#region Event (Map)

  handleRerenderMapAfterResizeBrowser() {
    this._map.updateSize();
  }

  handleZoomToFeature($event) {
    const data = $event.data;
    const layer = $event.layer as LayerListModel;
    if (!data || !layer) return;

    const dataId = data?.id?.value ?? data?.Id?.value ?? data?.id ?? data?.Id;
    const source = layer.vectorImageLayer.getSource();
    const singleHighlightSource = this._singleHighlightLayer.getSource();
    if (!dataId || !source || !singleHighlightSource) return;

    const features =
      source.getFeatures()?.length > 0
        ? source.getFeatures()
        : this._dataClusterSource?.getFeatures();
    if (!features?.length) return;

    const feature =
      features.find((element) => element.get('Id') === dataId) ??
      this._mapClusterService.getFeatureById(dataId);
    if (!feature) return;

    this._getDataSingleHighlightFeature(dataId, layer);
    singleHighlightSource.addFeature(feature);

    const geometry = feature.getGeometry();

    if (geometry instanceof Point) {
      const coordinates = geometry.getCoordinates();
      // const resolution = this.DEFAULT_ZOOM_RESOLUTION;
      // const zoom = this._view.getZoomForResolution(resolution);
      const zoom = this._view.getMaxZoom();
      this._mapService.goTo(this._view, coordinates, Math.ceil(zoom));
    }

    if (geometry instanceof Polygon) {
      const extent = geometry.getExtent();
      const center = this._mapService.getCenterCoordinateOfPolygon(geometry);
      const resolution = this._view.getResolutionForExtent(extent);
      const zoom = this._view.getZoomForResolution(resolution);
      this._mapService.goTo(this._view, center, Math.ceil(zoom) - 1);
    }
  }

  handleZoom($event) {
    const stepZoom = Number($event);
    if (isNaN(stepZoom)) return;

    this._mapService.adjustZoomView(this._view, stepZoom);
  }

  handleGoToHome($event) {
    this._mapService.goTo(this._view);
  }

  handleTrackPosition($event) {
    const tracking = Boolean($event);
    this._userPosition.setTracking(tracking);
  }

  handleToggleGroupBtn($event: Event) {
    $event.stopPropagation();
    if (this.isCollapsed) {
      this._popupService.openPopup('groupBtnPopup');
    } else {
      this._popupService.closePopup('groupBtnPopup');
    }
  }

  handleBackToBusinessOrganizationPage($event) {
    this._router.navigate(
      [
        'data-management',
        'business-organization',
        'detail',
        this.state.data.businessEntityId,
      ],
      {
        state: {
          baseEntId: this.state.data.baseEntId,
        },
      }
    );
  }

  handleOpenLayerlist() {
    this._closeOtherWidgets(WidgetType.Layerlist);
    if (!this._isShowLayerList) {
      this._layerListComponent.open();
      this._isShowLayerList = !this._isShowLayerList;
    } else this._layerListComponent.close();
  }

  handleOpenSearchWidget() {
    this._closeOtherWidgets(WidgetType.SearchWidget);
    if (!this._isShowSearchWidget) {
      this._searchWidgetComponent.open();
      this._isShowSearchWidget = !this._isShowSearchWidget;
    } else this._searchWidgetComponent.close();
  }

  handleOpenEditorWidget() {
    this._closeOtherWidgets(WidgetType.EditorWidget);
    if (!this._isShowEditorWidget) {
      this._editorWidgetComponent.open();
      this._isShowEditorWidget = !this._isShowEditorWidget;
    } else this._editorWidgetComponent.close();
  }

  handleCloseLayerlist() {
    this._isShowLayerList = false;
  }

  handleCloseSearchWidget() {
    this._isShowSearchWidget = false;
    this._abortDrawSearchEvent();
  }

  handleCloseEditorWidget() {
    this._isShowEditorWidget = false;
    this._abortDrawCreateEvent();
  }

  handleClosePopupLog($event) {
    this._singleHighlightLogLayer?.getSource()?.clear();
  }

  handleSearch($event) {
    const layer = $event;
    if (!layer) return;
    const maxResolution = layer.getMaxResolution();
    layer.unset('maxResolution');
    layer.getSource()?.once('featuresloadend', (event) => {
      layer.setMaxResolution(maxResolution);
    });
    layer.getSource()?.refresh();

    this._dataLayer?.getSource()?.refresh();
  }

  handleZoomToFeatureByCoordinates(shape) {
    const { coordinates, type } = shape;
    if (!coordinates || !type) return;

    this._singleHighlightLogLayer.getSource().addFeature(
      new Feature({
        geometry:
          type === DrawType.Point
            ? new Point(coordinates)
            : type === DrawType.Polygon
            ? new Polygon(coordinates)
            : new LineString(coordinates),
      })
    );

    if (type === DrawType.Point) {
      const zoom = this._view.getMaxZoom();
      this._mapService.goTo(this._view, coordinates, zoom);
      return;
    }
    this._zoomToFeatureByExtent(coordinates);
  }

  //#endregion

  //#region Event (Add-on)

  handleMeasure($event) {
    this._abortDrawSearchEvent();
    this._abortDrawCreateEvent();
    this._abortDrawUpdateEvent();
    this._abortReviewImportFeatureEvent();
    const type = $event as MeasureType;
    let measureTooltipElement: HTMLElement;
    let measureTooltip: Overlay;

    const polygonElement = this._overlayMeasurePolygon?.getElement();
    const lineElement = this._overlayMeasureLine?.getElement();

    switch (type) {
      case MeasureType.Area:
        this._toggleDrawMeasureTool(MeasureType.Area);

        if (polygonElement) polygonElement.hidden = false;
        if (lineElement) lineElement.hidden = true;
        if (this._drawMeasurePolygon) break;

        measureTooltipElement = document.createElement('div');
        this._mapService.setStyleOverlay(measureTooltipElement);
        measureTooltip = this._mapService.createHelpTooltip(
          measureTooltipElement
        );
        this._overlayMeasurePolygon = measureTooltip;
        this._map.addOverlay(measureTooltip);

        this._drawMeasurePolygon = this._mapService.initDrawInteraction(
          this._measurePolygonLayer.getSource(),
          DrawType.Polygon,
          StyleConstant.STYLE_MEASURE_DRAW
        );
        this._modifyMeasurePolygon = this._mapService.initModifyInteraction(
          this._measurePolygonLayer
        );
        this._snapMeasurePolygon = this._mapService.initSnapInteraction(
          this._measurePolygonLayer.getSource()
        );
        this._map.addInteraction(this._drawMeasurePolygon);
        this._map.addInteraction(this._modifyMeasurePolygon);
        this._map.addInteraction(this._snapMeasurePolygon);

        this._drawMeasurePolygon.on('drawstart', (event) => {
          const feature = event.feature;
          feature.getGeometry().on('change', (event) => {
            const geom = event.target;
            const output = this._mapService.formatArea(geom);
            const tooltipCoord = geom.getInteriorPoint().getCoordinates();
            const polygonElement = this._overlayMeasurePolygon?.getElement();
            if (polygonElement) {
              polygonElement.innerHTML = output;
            }
            measureTooltip.setPosition(tooltipCoord);
          });
        });

        this._drawMeasurePolygon.on('drawend', (event) => {
          measureTooltip.setOffset([0, -7]);
          measureTooltipElement = null;
          this._mapService.createMeasureTooltip(measureTooltipElement);
          this._map.removeInteraction(this._drawMeasurePolygon);
        });

        break;
      case MeasureType.Distance:
        this._toggleDrawMeasureTool(MeasureType.Distance);

        if (polygonElement) polygonElement.hidden = true;
        if (lineElement) lineElement.hidden = false;
        if (this._drawMeasureLine) break;

        measureTooltipElement = document.createElement('div');
        this._mapService.setStyleOverlay(measureTooltipElement);
        measureTooltip = this._mapService.createHelpTooltip(
          measureTooltipElement
        );
        this._overlayMeasureLine = measureTooltip;
        this._map.addOverlay(measureTooltip);

        this._drawMeasureLine = this._mapService.initDrawInteraction(
          this._measureLineLayer.getSource(),
          DrawType.LineString,
          StyleConstant.STYLE_MEASURE_DRAW
        );
        this._modifyMeasureLine = this._mapService.initModifyInteraction(
          this._measureLineLayer
        );
        this._snapMeasureLine = this._mapService.initSnapInteraction(
          this._measureLineLayer.getSource()
        );
        this._map.addInteraction(this._drawMeasureLine);
        this._map.addInteraction(this._modifyMeasureLine);
        this._map.addInteraction(this._snapMeasureLine);

        this._drawMeasureLine.on('drawstart', (event) => {
          const feature = event.feature;
          feature.getGeometry().on('change', (event) => {
            const geom = event.target;
            const output = this._mapService.formatLength(geom);
            const tooltipCoord = geom.getLastCoordinate();
            const polygonElement = this._overlayMeasureLine?.getElement();
            if (polygonElement) {
              polygonElement.innerHTML = output;
            }
            measureTooltip.setPosition(tooltipCoord);
          });
        });

        this._drawMeasureLine.on('drawend', (event) => {
          measureTooltip.setOffset([0, -7]);
          measureTooltipElement = null;
          this._mapService.createMeasureTooltip(measureTooltipElement);
          this._map.removeInteraction(this._drawMeasureLine);
        });

        break;
      case MeasureType.Refresh:
        if (this._measurePolygonLayer.getOpacity()) {
          if (polygonElement)
            polygonElement.parentNode?.removeChild(polygonElement);
          this._abortDrawMeasureEvent(MeasureType.Area);
          this.handleMeasure(MeasureType.Area);
        } else if (this._measureLineLayer.getOpacity()) {
          if (lineElement) lineElement.parentNode?.removeChild(lineElement);
          this._abortDrawMeasureEvent(MeasureType.Distance);
          this.handleMeasure(MeasureType.Distance);
        }
        break;
      case MeasureType.Delete:
        if (polygonElement)
          polygonElement.parentNode?.removeChild(polygonElement);
        if (lineElement) lineElement.parentNode?.removeChild(lineElement);
        this._abortDrawMeasureEvent();
        break;
      default:
        break;
    }
  }

  handleCapture($event) {
    if (!$event) return;
    const self = this;
    const captureType = $event as CaptureType;
    if (captureType === CaptureType.FullScreen) {
      const screenshot = self._mapElementRef.nativeElement;
      self.isCapturing = true;
      const config = { scale: 1.2, useCORS: true };
      setTimeout(() => {
        html2canvas(screenshot, config)
          .then(function (canvas) {
            canvas.toBlob(function (blob) {
              this._captureMap(blob);
            }, 'image/png');
          })
          .catch(console.error)
          .finally(() => {
            self.isCapturing = false;
          });
      }, 100);
    } else {
      self.isCropScreen = true;
      const sidebar = document.getElementById('sidebar');
      if (sidebar) {
        sidebar.style.position = 'relative';
        sidebar.style.zIndex = '10002';
      }
      const captureScreen = document.querySelector<HTMLElement>(
        '.wrapper-crop-screen .overlay'
      );
      if (captureScreen) {
        captureScreen.style.cursor = 'crosshair';
      }

      this.$mouseDownEvent = fromEvent(document.body, 'mousedown').subscribe(
        (e) => {
          const event = e as MouseEvent;
          this._mouseCaptureStart = {
            x: event.pageX,
            y: event.pageY,
          };
        }
      );

      this.$mouseUpEvent = fromEvent(document.body, 'mouseup').subscribe(
        (e) => {
          const event = e as MouseEvent;
          this._mouseCaptureEnd = {
            x: event.pageX,
            y: event.pageY,
          };
        }
      );
    }
  }

  handleSaveImage($event) {
    if (!$event) return;
    const self = this;
    self.isCapturing = true;
    self.isCropScreen = false;

    // Tính toán, trừ kích thước của sidebar
    const screenshot = self._mapElementRef.nativeElement;
    const sidebar = document.getElementById('sidebar');
    const sidebarBound = sidebar.getBoundingClientRect();
    const windowWidth = window.innerWidth;
    const sidebarWidth =
      windowWidth > sidebarBound.left ? sidebarBound.width : 0;

    const startPositionX =
      this._mouseCaptureStart.x < this._mouseCaptureEnd.x
        ? this._mouseCaptureStart.x
        : this._mouseCaptureEnd.x;
    const startPositionY =
      this._mouseCaptureStart.y < this._mouseCaptureEnd.y
        ? this._mouseCaptureStart.y
        : this._mouseCaptureEnd.y;
    const endPositionX =
      this._mouseCaptureStart.x > this._mouseCaptureEnd.x
        ? this._mouseCaptureStart.x
        : this._mouseCaptureEnd.x;
    const endPositionY =
      this._mouseCaptureStart.y > this._mouseCaptureEnd.y
        ? this._mouseCaptureStart.y
        : this._mouseCaptureEnd.y;

    this.$mouseUpEvent.unsubscribe();
    this.$mouseDownEvent.unsubscribe();

    var i = new Image();
    i.onload = function () {
      const config = {
        scale: 1.2,
        useCORS: true,
        height: endPositionY - startPositionY,
        width: endPositionX - startPositionX,
        x: startPositionX - sidebarWidth,
        y: startPositionY,
        // height: i.height,
        // width: i.width,
        // x: mouseStart.x - sidebarWidth,
        // y: mouseStart.y,
      };
      setTimeout(() => {
        html2canvas(screenshot, config)
          .then(function (canvas) {
            canvas.toBlob(function (blob) {
              this._captureMap(blob);
            }, 'image/png');
            sidebar.removeAttribute('style');
          })
          .catch(console.error)
          .finally(() => {
            self.isCapturing = false;
          });
      }, 100);
    };
    i.src = $event;
  }

  handleChooseFeature(feature, layer) {
    const resolution = this._view.getResolution();
    const maxResolution = layer.vectorImageLayer.getMaxResolution();
    if (resolution > maxResolution) return;

    this._mapService.removeFeature(this._singleHighlightLayer?.getSource());
    this._mapService.addFeature(
      this._singleHighlightLayer?.getSource(),
      feature
    );
    const dataId =
      feature.getProperties()['Id'] ??
      feature.getProperties()?.['features']?.[0]?.getProperties()['Id'];
    if (!dataId) return;
    const clusterFeature = this._mapClusterService.getClusterCircleFeature(
      this.selectedFeaturesOnMap,
      this._view.getResolution(),
      feature
    );
    this.isSelectFeaturesPopup = false;
    this.selectedFeaturesOnMap = [];
    this._singleHighlightClusterLayer
      .getSource()
      .addFeature(clusterFeature?.[0]);
    this._getDataSingleHighlightFeature(dataId, layer);
    this.handleZoomToFeature({ data: { id: dataId }, layer: layer });
  }

  //#endregion

  //#endregion

  //#region Data

  private _getParamByCondition() {
    this.domainId = CacheAll.getCookie(CacheConst.DOMAIN_ID);
    this._paramService
      .getByCondition({
        code: 'THAMSO_RANHGIOI',
        catParameterCode: 'THAMSO_RANHGIOI',
        domainId: this.domainId,
      })
      .subscribe(
        (res: ApiReturnModel) => {
          if (res.code !== 0) return;
          const data = res.data as ParamModel;
          const value = JSON.parse(data.value);
          this.bbox = value.bbox;
          this.provinceId = value.provinceId;
          if (!this.bbox || !this.provinceId) {
            this._toastrService.error(
              'Không tìm thấy thông số cấu hình ranh giới!'
            );
            return;
          }
          const center =
            decodeURIComponent(value.center)?.split(',')?.length > 1
              ? decodeURIComponent(value.center)
                  .split(',')
                  .splice(0, 2)
                  .map(Number)
              : [106.7, 11.15];
          const wkt = value.wkt ? decodeURIComponent(value.wkt) : undefined;
          this._mapService.setWKT(wkt, center);

          this._registryView();
          this._registryMap();
          this._registryMapTool();
          this._registryViewEvent();
          this._registryMapEvent();
          this._registryBaseLayer();
          this._registryFunctionLayer();
          this._registryFunctionLayerEvent();
          this._mapService.goTo(this._view);
        },
        (error) => {
          this._toastrService.error(
            'Không tìm thấy thông số cấu hình ranh giới!'
          );
        }
      );
  }

  private _getListLayer(layers: LayerListModel[]) {
    this.listLayers = layers.filter(
      (layer) =>
        layer?.tableStatus?.code === TableStatus.CreatedAndUpdated &&
        layer?.status?.code === StatusType.Show
    );
    this.sortedListLayers = [...this.listLayers].sort((curr, prev) =>
      curr.shapeType < prev.shapeType
        ? 1
        : curr.shapeType > prev.shapeType
        ? -1
        : 0
    );
    this.sortedListLayers = this.sortedListLayers.map((element) => {
      const subCode = element.subCode ? '_' + element.subCode : '';
      element.codeOnDb = element.codeOnDb + subCode;
      return element;
    });

    this._registryDataLayer();
    this._toggleLayerByUrl();
    this._mapClusterService.importLayerIcons(this.listLayers);

    // this._layerListService.getListFMITDA('').subscribe(
    //   (rs) => {
    //     const result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.listLayers = result.data as LayerListModel[];
    //       this.listLayers = this.listLayers.filter(
    //         (layer) =>
    //           layer?.tableStatus?.code === TableStatus.CreatedAndUpdated
    //       );
    //       this.sortedListLayers = [...this.listLayers].sort((curr, prev) =>
    //         curr.shapeType < prev.shapeType
    //           ? 1
    //           : curr.shapeType > prev.shapeType
    //           ? -1
    //           : 0
    //       );
    //       this.sortedListLayers = this.sortedListLayers.map((element) => {
    //         const subCode = element.subCode ? '_' + element.subCode : '';
    //         element.codeOnDb = element.codeOnDb + subCode;
    //         return element;
    //       });
    //       this._registryDataLayer();
    //     } else {
    //       if (!this._authService.checkInvalidResponse(result))
    //         this._toastrService.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this._toastrService.error(error.message);
    //   }
    // );
  }

  private _getLayerFields(
    layerCode,
    layerSubCode,
    isView: boolean,
    modelType: ModelType,
    callback?: Function
  ) {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = layerCode ?? '';
    const objClassSubCode = layerSubCode ?? '';
    const enable = '';

    this._dynamicByAreaService
      .getListObjectFieldByModelType(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        enable,
        isView,
        modelType
      )
      .subscribe(
        (response) => {
          const result = response as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as LayerFieldsModel[];
            if (isView) this.selectedLayerFieldsSearch = data;
            if (callback instanceof Function) {
              callback(data);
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

  private _getDataSingleHighlightFeature(
    dataId: string,
    layer: LayerListModel
  ) {
    const objClassCode = layer.code ?? '';
    const objClassSubCode = layer.subCode ?? '';

    this._basicService.setParamsURL({
      id: dataId,
      layerCode: objClassCode,
      layerSubCode: objClassSubCode,
    });

    this._dynamicByAreaService
      .getObjectById(
        dataId,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        layer.type
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ClickResultModel;
            if (data) {
              this._openPopupData(
                layer.name,
                layer.code,
                layer.subCode,
                data,
                layer.type
              );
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

  private _getDataMultiHighlightFeature(
    listDataId: string[],
    layer: LayerListModel
  ) {
    if (!listDataId?.length || !layer) {
      this._searchWidgetComponent.showDataDrawSearch([]);
      return;
    }

    this._dynamicByAreaService
      .getObjectByListId(listDataId, layer, layer.type)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result?.data?.data ?? result?.data;
            if (!data?.length) return;

            this._searchWidgetComponent.showDataDrawSearch(data);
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

  private _exportDataDrawSearchToExcel(
    listDataId: string[],
    searchLayer: LayerEditorModel,
    modelType: ModelType
  ) {
    // this._mapService
    //   .exportDrawSearchDataToExcel(listDataId, searchLayer)
    this._dynamicByAreaService
      .exportDrawSearchDataToExcel(listDataId, searchLayer, modelType)
      .subscribe(
        (rs) => {
          Basic.exportExcel(rs, searchLayer.code);
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _exportDataAttributeSearchToExcel(
    searchKey: string,
    layer: LayerEditorModel,
    modelType: ModelType
  ) {
    this._dynamicByAreaService
      .exportExcelByObjClassCode(
        layer.code,
        layer.subCode,
        searchKey,
        modelType
      )
      .subscribe(
        (rs) => {
          Basic.exportExcel(rs, layer.code);
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _importExcel(
    selectedLayer: LayerListModel,
    excelFileData,
    formData: FormData,
    callback
  ) {
    this._dynamicByAreaService
      .importExcelByObjClassCode(
        selectedLayer.code,
        selectedLayer.subCode,
        formData,
        selectedLayer.type
      )
      .subscribe(
        (rs) => {
          if (callback instanceof Function) callback();

          const result = rs as ApiReturnModel;
          if (result.code !== 0) {
            this._toastrService.error(result.message);
            return;
          }

          if (!this._authService.checkInvalidResponse(result)) {
            this._exportResultModalComponent.open(
              excelFileData,
              result.data,
              selectedLayer.type === ModelType.Dynamic ? 2 : 1
            );
          }

          const source = selectedLayer?.vectorImageLayer?.getSource();
          if (!source) return;

          source.once('featuresloadend', (event) => {
            const features = event.features;
            features.forEach((feature) => {
              const geometry = feature.getGeometry();
              const extent = geometry.getExtent();
              this._mapService.reloadTileByExtent(
                this._view,
                this._dataLayer.getSource(),
                extent,
                geometry.getType() as DrawType
              );
            });
          });
          source.refresh();
          this._mapClusterService.refreshClusterSource();
        },
        (error) => {
          if (callback instanceof Function) callback();
          this._toastrService.error(error.message);
        }
      );
  }

  private _addFeature(data: object) {
    const objClassCode = this._selectedLayerToEditor?.code ?? '';
    const objClassSubCode = this._selectedLayerToEditor?.subCode ?? '';
    const modelType = this._selectedLayerToEditor.type;

    this._dynamicByAreaService
      .createObject(
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        data,
        modelType
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('editor-widget-create_success') +
                this._selectedLayerToEditor.name
            );

            this._coordinateData = undefined;
            this._searchWidgetComponent?.refreshDataSearch();

            const layer = this.listLayers.find(
              (element) =>
                element.code === this._selectedLayerToEditor.code &&
                element.subCode === this._selectedLayerToEditor.subCode
            );
            if (!layer) return;

            // publish add success to Editor Widget
            this._publishAddingSuccess();

            this._map.removeInteraction(this._drawCreate);
            this._drawCreate = undefined;
            let coordinates;

            if (this._selectedLayerToEditor.type === ModelType.Dynamic) {
              const shape = data['Shape'];
              if (!shape) return;

              const type = shape.startsWith('POINT(')
                ? DrawType.Point
                : shape.startsWith('LINESTRING(')
                ? DrawType.LineString
                : shape.startsWith('POLYGON(')
                ? DrawType.Polygon
                : DrawType.Point;
              const coordinateArray =
                this._basicService.getDynamicArrayGeoValue(shape);
              coordinates =
                type === DrawType.Point
                  ? [...coordinateArray, ...coordinateArray]
                  : type === DrawType.LineString
                  ? new LineString(shape['coordinates']).getExtent()
                  : new Polygon(coordinateArray).getExtent();
              this._mapService.reloadTileByExtent(
                this._view,
                this._dataLayer.getSource(),
                coordinates,
                type
              );
            } else {
              const shape = data['shape'];
              if (!shape) return;

              const type = shape['type'];
              coordinates =
                type === DrawType.Point
                  ? [...shape['coordinates'], ...shape['coordinates']]
                  : type === DrawType.LineString
                  ? new LineString(shape['coordinates']).getExtent()
                  : new Polygon(shape['coordinates']).getExtent();
              this._mapService.reloadTileByExtent(
                this._view,
                this._dataLayer.getSource(),
                coordinates,
                type
              );
            }

            this._zoomToFeatureByExtent(coordinates);
            layer?.vectorImageLayer?.getSource()?.refresh();
            this._mapClusterService.refreshClusterSource();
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

  private _updateFeature(layer: LayerListModel, dataId: string, data: object) {
    const objClassCode =
      this._selectedLayerToUpdate?.code ??
      this._selectedLayerToEditor?.code ??
      '';
    const objClassSubCode =
      this._selectedLayerToUpdate?.subCode ??
      this._selectedLayerToEditor?.subCode ??
      '';
    const modelType =
      this._selectedLayerToUpdate?.type ?? this._selectedLayerToEditor?.type;

    this._dynamicByAreaService
      .updateObject(
        dataId,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        data,
        modelType
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('editor-widget-update_success') +
                this._selectedLayerToUpdate.name
            );

            this._searchWidgetComponent?.refreshDataSearch();

            this._map.removeInteraction(this._modify);
            this._modify = undefined;
            const dataLayerSource: any = this._dataLayer.getSource();

            if (layer.shapeType === DrawType.LineString) {
              layer?.vectorImageLayer?.getSource()?.refresh();
              // dataLayerSource?.refresh();

              this._popupDataComponent.close();
              this._popupDataDynamicComponent.close();

              // publish add success to Editor Widget
              this._publishAddingSuccess();
              return;
            }

            const feature = this._mapService.getFirstOrDefaultFeature(
              this._singleHighlightLayer?.getSource()
            );
            const geometry = feature.getGeometry();
            const extent = geometry.getExtent();

            const featureModify = this._mapService.getFirstOrDefaultFeature(
              this._modifyLayer?.getSource()
            );
            const geometryModify = featureModify.getGeometry();
            const extentModify = geometryModify.getExtent();

            const showingLayers = dataLayerSource?.getParams()?.LAYERS;
            const lineStringLayer = this.listLayers.find(
              (layer) =>
                showingLayers?.split(',')?.includes(layer.codeOnDb) &&
                layer.shapeType === DrawType.LineString
            );
            if (lineStringLayer) {
              dataLayerSource?.refresh();
            } else {
              this._mapService.reloadTileByExtent(
                this._view,
                dataLayerSource,
                extent,
                geometry.getType() as DrawType
              );

              this._mapService.reloadTileByExtent(
                this._view,
                dataLayerSource,
                extentModify,
                geometryModify.getType() as DrawType
              );
            }

            this._zoomToFeatureByExtent(extentModify);
            layer?.vectorImageLayer?.getSource()?.refresh();
            lineStringLayer?.vectorImageLayer?.getSource()?.refresh();
            this._mapClusterService.refreshClusterSource();

            this._mapService.removeFeature(
              this._singleHighlightLayer?.getSource()
            );
            this._mapService.removeFeature(
              this._singleHighlightModifyLayer?.getSource()
            );
            this._mapService.removeFeature(this._modifyLayer?.getSource());

            this._popupDataComponent.close();
            this._popupDataDynamicComponent.close();

            // publish add success to Editor Widget
            this._publishAddingSuccess();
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

  private _loadDataByGroup() {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const code = '';
    const subCode = '';
    const modelType = ModelType.Static;

    this._dynamicByAreaService
      .getListObjectClassByGroup(
        sortBy,
        sortOrder,
        code,
        subCode,
        this._FUNC_MODULE_CODE,
        modelType
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.layerGroupData = result.data as LayerGroupModel[];
            this.layerGroupData.sort((g1, g2) =>
              g1.seqNum > g2.seqNum ? 1 : g1.seqNum < g2.seqNum ? -1 : 0
            );
            this.layerGroupData = this.layerGroupData.filter(
              (layerGroup) =>
                layerGroup.show === undefined || layerGroup.show === '1'
            );
            for (const group of this.layerGroupData) {
              group.children = group.children
                .filter(
                  (layer) =>
                    layer?.status?.code === StatusType.Show ||
                    layer?.statusCode === StatusType.Show
                )
                .filter((child: LayerListModel) => {
                  const wmtsLayer = (this._WMTSCapabilities as any)?.[
                    'Contents'
                  ]?.['Layer']?.some(
                    (layer: any) => layer?.Title === child.codeOnDb
                  );
                  return wmtsLayer;
                });
              group.children.sort((g1, g2) =>
                g1.seqNumInGroup > g2.seqNumInGroup
                  ? 1
                  : g1.seqNumInGroup < g2.seqNumInGroup
                  ? -1
                  : 0
              );
            }
            const layers = [].concat.apply(
              [],
              this.layerGroupData.map((group) => group.children)
            );
            this._getListLayer(layers);

            if (this.state) {
              const layerCode = this.state.layerCode;
              const layer = layers.find((layer) => layer.code === layerCode);
              if (!layer) return;

              this._selectedLayerToEditor = layer;
              this._pubSubService.onSelectLayerPub(this._selectedLayerToEditor);
              this._getLayerFields(
                this._selectedLayerToEditor.code,
                this._selectedLayerToEditor.subCode,
                false,
                this._selectedLayerToEditor.type
              );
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

  private _loadFieldType() {
    if (!this._basicService.isActiveForLDG()) return;

    this._mainService
      .getSortedListObjTypesByObjClass('FieldType', 'seqNum', 'asc')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listFieldType = result.data as ObjTypeModel[];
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

  //#region Method

  private _openPopupSummary(
    layerName: string,
    layerCode: string,
    layerSubCode: string,
    data: any
  ) {
    this._popupSummaryComponent.open(layerName, data, layerCode, layerSubCode);
    this._popupDataComponent.close();
    this._popupDataDynamicComponent.close();
    this._popupEditorComponent.close();
    this._popupEditorDynamicComponent.close();
  }

  private _openPopupData(
    layerName: string,
    layerCode: string,
    layerSubCode: string,
    data: any,
    modelType: ModelType
  ) {
    if (modelType === ModelType.Dynamic)
      this._popupDataDynamicComponent.open(
        layerName,
        data,
        layerCode,
        layerSubCode
      );
    else
      this._popupDataComponent.open(layerName, data, layerCode, layerSubCode);
    this._popupEditorComponent.close();
    this._popupEditorDynamicComponent.close();
    this._popupSummaryComponent.close();
  }

  private _openPopupCreateFeature(layer: LayerListModel, data?: any) {
    this._popupSummaryComponent.close();
    this._popupEditorComponent.setCreateCoordinatesFeature(
      this._coordinateData?.shape?.coordinates,
      layer.shapeType
    );
    this._popupEditorDynamicComponent.setCoordinatesFeature(
      this._coordinateData?.shape?.coordinates
    );
    this._getLayerFields(
      layer.code,
      layer.subCode,
      false,
      layer.type,
      (fields) => {
        if (layer.type === ModelType.Dynamic)
          this._popupEditorDynamicComponent?.open(
            layer,
            fields,
            PopupSize.MD,
            data
          );
        else
          this._popupEditorComponent?.open(layer, fields, PopupSize.MD, data);
      }
    );
  }

  private _closeOtherWidgets(openWidget: string) {
    this._abortAllEvent();
    const widgetType = openWidget as WidgetType;
    switch (widgetType) {
      case WidgetType.Layerlist:
        this._searchWidgetComponent.close();
        this._editorWidgetComponent.close();
        break;
      case WidgetType.SearchWidget:
        this._layerListComponent.close();
        this._editorWidgetComponent.close();
        break;
      case WidgetType.EditorWidget:
        this._layerListComponent.close();
        this._searchWidgetComponent.close();
        break;
      default:
        break;
    }
  }

  private _abortDrawSearchEvent() {
    this._mapService.clearInteractionsByType(this._map, this._drawSearch);
    this._drawSearchLayer.getSource().clear();
    this._multiHighlightLayer.getSource().clear();
    this._searchWidgetComponent?.clearAttributesSearch();
  }

  private _abortDrawCreateEvent() {
    this._mapService.clearInteractionsByType(this._map, this._drawCreate);
    this._drawCreateLayer.getSource().clear();
    this._editorWidgetComponent?.clearResultDrawCreate();
  }

  private _abortDrawUpdateEvent() {
    this._mapService.clearInteractionsByType(this._map, this._modify);
    this._modifyLayer.getSource().clear();
    this._singleHighlightModifyLayer.getSource().clear();
    this._popupEditorComponent?.close();
    this._popupEditorDynamicComponent?.close();
  }

  private _abortReviewImportFeatureEvent() {
    this._multiReviewImportFeatureLayer.getSource().clear();
  }

  private _abortDrawMeasureEvent(type: MeasureType = null) {
    if (type === MeasureType.Area || type === null) {
      this._mapService.removeFeature(this._measurePolygonLayer.getSource());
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
      this._mapService.removeFeature(this._measureLineLayer.getSource());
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
      this._addOnWidgetComponent.abortMeasurementWidget();
      this._addOnWidgetComponent.closeIntroInfoModal();
    }
  }

  private _abortAllEvent() {
    this._abortDrawSearchEvent();
    this._abortDrawCreateEvent();
    this._abortDrawUpdateEvent();
    this._abortDrawMeasureEvent();
    this._abortReviewImportFeatureEvent();
  }

  private _toggleDrawMeasureTool(type: MeasureType) {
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

  private _dataProcessingForActionObj(data) {
    let obj = {};
    for (const [key, value] of Object.entries(data)) {
      let _keyLowerCase = key?.toLowerCase();
      let _value = value as any;
      if (_value.componentUi == 'Combobox(SingleChoice)') {
        if (_value.value) {
          obj[key] = {
            code: _value.value,
            ..._value.object,
          };
        } else {
          obj[key] = null;
        }
      } else if (
        _value.type == 'ArrayObjType' &&
        _value.componentUi == 'Combobox(MultiChoice)'
      ) {
        if (_value.objects) {
          obj[key] = _value.objects;
        } else if (_value.value) {
          let stringArr = _value.value as string[];
          let arr = [];
          for (let i of stringArr) {
            arr.push({
              code: i,
            });
          }
          obj[key] = arr;
        } else {
          obj[key] = null;
        }
      } else if (_value.type == 'string' && _value.componentUi == 'InputText') {
        obj[key] = Basic.trimAndRemoveDoubleSpace(_value.value);
      } else if (_value.type == 'DateTime') {
        obj[key] = Basic.DateTimeLocalToDateTime(_value.value);
      } else {
        obj[key] = _value.value;
      }
      //edit coordinates/district/ward
      if (_keyLowerCase === 'shape') {
        obj[key] = _value;
      }
      if (_keyLowerCase === 'district') {
        obj[key] = {
          code: _value.value ?? _value.code,
        };
      }
      if (_keyLowerCase === 'ward') {
        obj[key] = {
          code: _value.value ?? _value.code,
        };
      }
      //applied fields
      if (_keyLowerCase === 'appliedfields') {
        obj[key] = _value;
      }
    }

    return obj;
  }

  private _publishAddingSuccess() {
    this._popupEditorComponent.close();
    this._popupEditorDynamicComponent.close();
    this._editorWidgetComponent.addingSuccess();
  }

  private _checkIntersectFeature(
    source: VectorSource,
    type: string,
    coordinates: Coordinate | Coordinate[] | Coordinate[][]
  ): string {
    let messageError = 'editor-widget-error_geometry_invalid';
    if (!source) return messageError;

    let geometry: Geometry;
    if (type === DrawType.Point) {
      geometry = this._mapService.initCircleGeometry(coordinates as Coordinate);
      messageError = 'editor-widget-error_point_intersect';
    } else if (type === DrawType.Polygon) {
      geometry = new Polygon(coordinates as Coordinate[][]);
      messageError = 'editor-widget-error_polygon_intersect';
    } else if (type === DrawType.LineString) {
      geometry = new LineString(coordinates as Coordinate[]);
      messageError = 'editor-widget-error_linestring_intersect';
    }

    if (!geometry && type && coordinates) {
      return messageError;
    }

    const modifyFeatures = this._singleHighlightModifyLayer
      .getSource()
      .getFeatures();
    const feature =
      modifyFeatures.length === 0
        ? this._mapService.initFeature(geometry)
        : modifyFeatures[0];
    const features = this._mapService.getIntersectFeature(source, feature);
    if (features?.length === 0) {
      messageError = undefined;
    }
    return messageError;
  }

  private _captureMap(blob) {
    const link = document.createElement('a');
    link.download = 'screenshot.png';
    link.href = URL.createObjectURL(blob);
    link.click();
  }

  private _toggleLayerByUrl() {
    const selectedLayer = this.sortedListLayers.find(
      (layer) =>
        layer.code === this.selectedFeatureLayerCode &&
        (!this.selectedFeatureLayerSubCode ||
          (this.selectedFeatureLayerSubCode &&
            layer.subCode === this.selectedFeatureLayerSubCode))
    );

    if (!selectedLayer) return;

    const toggleEvent = {
      type: 'single',
      isVisible: true,
      data: [selectedLayer],
    };

    this.handleToggleLayer(toggleEvent);
  }

  private _zoomToFeatureByUrl() {
    const selectedLayer = this.sortedListLayers.find(
      (layer) =>
        layer.code === this.selectedFeatureLayerCode &&
        (!this.selectedFeatureLayerSubCode ||
          (this.selectedFeatureLayerSubCode &&
            layer.subCode === this.selectedFeatureLayerSubCode))
    );

    if (!selectedLayer) return;

    const zoomEvent = {
      data: {
        id: {
          value: this.selectedFeatureId,
        },
      },
      layer: selectedLayer,
    };
    this.handleZoomToFeature(zoomEvent);

    this._pubSubService.onSelectLayerPub(selectedLayer);
  }

  private _zoomToFeatureByExtent(extent) {
    if (!extent) return;
    const resolution = this._view.getResolutionForExtent(extent);
    const zoom = this._view.getZoomForResolution(resolution);
    this._mapService.goTo(this._view, extent, Math.ceil(zoom) - 1);
  }

  getLayerByFeature(feature: Feature) {
    const codeOnDb =
      feature?.getId()?.toString()?.split('.')?.[0] ??
      feature
        ?.getProperties()
        ?.['features']?.[0]?.getId()
        ?.toString()
        ?.split('.')?.[0];
    const layer = this.sortedListLayers.find(
      (layer) => layer.codeOnDb === codeOnDb
    );
    return layer;
  }

  triggerCreateEvent() {
    if (this.state) {
      const shape = this.state.shape as ShapeModel;
      if (!this._selectedLayerToEditor || !shape) return;

      const coordinate = shape.coordinates;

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

      this._coordinateData = {
        shape: {
          type: this._selectedLayerToEditor.shapeType,
          coordinates: coordinate,
        },
        district: districtProperties,
        ward: wardProperties,
      };

      const point = this._mapService.initFeature(new Point(coordinate));
      this._drawCreateLayer.getSource().addFeature(point);

      const resolution = this.DEFAULT_ZOOM_RESOLUTION;
      const zoom = this._view.getZoomForResolution(resolution);
      this._mapService.goTo(this._view, coordinate, Math.ceil(zoom));

      this._openPopupCreateFeature(
        this._selectedLayerToEditor,
        this.state.data
      );
    }
  }

  //#endregion
}
