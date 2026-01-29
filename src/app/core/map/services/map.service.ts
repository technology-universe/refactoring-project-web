import { ElementRef, Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import * as StyleConstant from '../constants/style.const';

import { Feature, Map, View, Geolocation, Overlay, ImageTile } from 'ol';
import GeoJSON from 'ol/format/GeoJSON';
import { Layer, Image, Tile, Vector, VectorImage } from 'ol/layer';
import ImageArcGISRest from 'ol/source/ImageArcGISRest';
import OSM from 'ol/source/OSM';
import TileWMS from 'ol/source/TileWMS';
import ImageWMS from 'ol/source/ImageWMS';
import VectorSource from 'ol/source/Vector';
import ImageSource from 'ol/source/Image';
import { ScaleLine } from 'ol/control';
import { Icon, Style } from 'ol/style';
import { Draw, Interaction, Modify, Snap } from 'ol/interaction';
import { Extent, getBottomLeft } from 'ol/extent';
import { Geometry, Polygon, Circle, MultiPolygon, LineString } from 'ol/geom';
import { register } from 'ol/proj/proj4';
import { fromLonLat, transform } from 'ol/proj';
import { /* bbox as bboxStrategy, */ all, bbox } from 'ol/loadingstrategy';

import proj4 from 'proj4';
import { DrawType } from '../enums/drawType';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';
import { Coordinate } from 'ol/coordinate';
import { createBox, GeometryFunction } from 'ol/interaction/Draw';
import { LayerEditorModel } from '@app/shared/models/layerlist.model';
import { SRID } from '../constants/srid.const';
import { Area } from '@app/shared/models/global.model';
import * as turf from '@turf/turf';
import { fromCircle } from 'ol/geom/Polygon';
import { getArea, getLength } from 'ol/sphere';
import ImageWrapper from 'ol/Image';
import TileSource from 'ol/source/Tile';
import WMTS, { optionsFromCapabilities } from 'ol/source/WMTS';
import WMTSCapabilities from 'ol/format/WMTSCapabilities';
import XYZ from 'ol/source/XYZ';
import { BasicService } from '@app/core/services/basic/basic.service';
import { BasemapType } from '../enums/basemapId';
import ResizeObserver from 'node_modules/resize-observer-polyfill';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { getUserArea } from '@app/core/utils/user-params.util';

@Injectable({
  providedIn: 'root',
})
export class MapService {
  //#region Constant

  private readonly HOST_NAME_API = environment.HOST_NAME_API;
  private readonly HOST_NAME_ORIGIN = environment.HOST_NAME_ORIGIN;
  private readonly MAIN_API_URL = environment.MAIN_API_URL;
  private readonly ITD_API_URL = environment.ITD_API_URL;
  private readonly ITP_API_URL = environment.ITP_API_URL;
  private readonly PB_API_URL = environment.PB_API_URL;
  private readonly DITAGIS_API_URL = environment.ARCGIS_SXD_URL;
  private readonly WORK_SPACE_NAME = environment.GEOSERVER_WORK_SPACE_NAME;
  private readonly ARCGIS_SERVER_WMS_API_URL =
    'https://sotnmt.baria-vungtau.gov.vn:8443/arcgisssl/rest/services/CHUYENDE_ATLASVUNGTAU/BANDONEN/MapServer/WMTS/1.0.0/WMTSCapabilities.xml';
  private readonly GEOSERVER_WMS_API_URL =
    environment.GEOSERVER_URL + this.WORK_SPACE_NAME + '/wms';
  private readonly GEOSERVER_OWS_API_URL =
    environment.GEOSERVER_URL + this.WORK_SPACE_NAME + '/ows';
  private readonly MAPPROXY_URL = environment.MAPPROXY_URL;
  private readonly MAPPROXY_WMTS_CAPABILITIES =
    environment.MAPPROXY_WMTS_CAPABILITIES;
  private readonly GEOSERVER_WMTS_CAPABILITIES =
    environment.GEOSERVER_WMTS_CAPABILITIES;
  private readonly ARCGIS_WMTS_CAPABILITIES =
    environment.ARCGIS_WMTS_CAPABILITIES;
  private readonly PROJCS_NAME_DEFAULT = SRID.WGS84.project;
  private readonly PROJCS_NAME = SRID.VN2000.project;
  private CENTER_COORDINATES =
    decodeURIComponent(environment.CENTER_COORDINATES)?.split(',')?.length > 1
      ? decodeURIComponent(environment.CENTER_COORDINATES)
          .split(',')
          .splice(0, 2)
          .map(Number)
      : [106.7, 11.15];
  private readonly _DEFAULT_ZOOM = !isNaN(Number(environment.DEFAULT_ZOOM))
    ? Number(environment.DEFAULT_ZOOM)
    : 10;
  private readonly _MIN_ZOOM = !isNaN(Number(environment.MIN_ZOOM))
    ? Number(environment.MIN_ZOOM)
    : 10;
  private readonly _MAX_ZOOM = !isNaN(Number(environment.MAX_ZOOM))
    ? Number(environment.MAX_ZOOM)
    : 19;
  // private readonly MIN_RESOLUTION = !isNaN(Number(environment.MIN_RESOLUTION))
  //   ? Number(environment.MIN_RESOLUTION)
  //   : 25;
  // private readonly MAX_RESOLUTION = !isNaN(Number(environment.MAX_RESOLUTION))
  //   ? Number(environment.MAX_RESOLUTION)
  //   : 25;
  private readonly DEFAULT_DURATION = 400;
  private readonly INVALID_RANGE_RADIUS = 5;
  private readonly DISTRICT_LAYER = environment.DISTRICT_LAYER;
  private readonly WARD_LAYER = environment.WARD_LAYER;
  private readonly REGION_LAYER = environment.REGION_LAYER;
  private readonly CUSTOM_GRID = environment.CUSTOM_GRID;
  private readonly BLANK_IMAGE_BASE64 =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVQYV2NgYAAAAAMAAWgmWQ0AAAAASUVORK5CYII=';
  private WKT = GlobalVariables.WKT;

  private _WMTS: any;

  //#endregion

  //#region Variable

  private _mapBaseLayers: { type: BasemapType; layer: Tile<TileSource> }[];
  private _wardTileSource: ImageSource;
  private _regionTileSource: ImageSource;
  private _validObjectLayers: string[] = [];

  get domainId() {
    return CacheAll.getCookie(CacheConst.DOMAIN_ID);
  }
  get provinceId() {
    return getUserArea()?.provinceId;
  }
  get bbox() {
    return getUserArea()?.bbox;
  }
  get mapType() {
    return getUserArea()?.mapType;
  }
  get minZoom() {
    return !isNaN(getUserArea()?.minZoom)
      ? Number(getUserArea()?.minZoom)
      : this._MIN_ZOOM;
  }
  get maxZoom() {
    return !isNaN(getUserArea()?.maxZoom)
      ? Number(getUserArea()?.maxZoom)
      : this._MAX_ZOOM;
  }
  get defaultZoom() {
    return !isNaN(getUserArea()?.defaultZoom)
      ? Number(getUserArea()?.defaultZoom)
      : this._DEFAULT_ZOOM;
  }
  get wkt() {
    return decodeURIComponent(getUserArea()?.wkt ?? environment.WKT);
  }
  get center() {
    const value = getUserArea()?.center;
    const result =
      value?.indexOf(',') > -1
        ? value.split(',')?.map(Number)
        : this.CENTER_COORDINATES;
    return result;
  }

  //#endregion

  //#region Constructor

  constructor(
    private http: HttpClient,
    private basicService: BasicService
  ) {
    this.configMap();
  }

  //#endregion

  //#region Hooks

  //#endregion

  //#region Map

  // setWKT(wkt, center) {
  //   if (center) this.CENTER_COORDINATES = center;
  //   if (wkt) {
  //     this.WKT = wkt;
  //     proj4.defs(this.PROJCS_NAME, this.WKT);
  //     register(proj4);
  //   }
  // }

  public initBaseLayers() {
    this._mapBaseLayers = [
      {
        type: BasemapType.Map,
        layer: new Tile({
          source:
            this.mapType === 'google'
              ? new XYZ({
                  url: `https://mt1.google.com/vt/lyrs=${BasemapType.Map}&x={x}&y={y}&z={z}`,
                  crossOrigin: 'anonymous',
                })
              : new OSM({
                  cacheSize: 320,
                }),
          visible: true,
        }),
      },
      {
        type: BasemapType.Satellite,
        layer: new Tile({
          source: new XYZ({
            url: `https://mt1.google.com/vt/lyrs=${BasemapType.Satellite}&x={x}&y={y}&z={z}`,
            crossOrigin: 'anonymous',
          }),
          visible: false,
        }),
      },
    ];
  }

  public initDefaultMap(
    mapElementRef: ElementRef<HTMLElement>,
    mapView: View,
    options?: any
  ): Map {
    const htmlElement = mapElementRef?.nativeElement;
    if (!htmlElement) return;

    this.initBaseLayers();
    const map = new Map({
      controls: [],
      view: mapView,
      layers: this._mapBaseLayers.map((mapBaseLayer) => mapBaseLayer.layer),
      target: htmlElement,
    });

    const observer = new ResizeObserver((entries) => {
      map.updateSize();
    });

    observer.observe(htmlElement);

    return map;
  }

  public changeBaseLayer(basemapType: BasemapType) {
    this._mapBaseLayers.forEach((mapBaseLayer) => {
      mapBaseLayer?.layer?.setVisible(mapBaseLayer.type === basemapType);
    });
  }

  //#endregion

  //#region View

  public initDefaultView(): View {
    const view = new View({
      projection: this.PROJCS_NAME,
      center: fromLonLat(this.center, this.PROJCS_NAME),
      // zoom: this.defaultZoom,
      // minZoom: this.MIN_ZOOM,
      // maxZoom: this.MAX_ZOOM,
      constrainResolution: true,
      // zoomFactor: 4,
      // minZoom: this.minZoom,
      extent: this.bbox?.split(', ')?.map(Number) ?? null,
    });
    const resolution = view.getResolutionForExtent(
      this.bbox?.split(', ')?.map(Number)
    );
    const zoom = view.getZoomForResolution(resolution);
    view.setZoom(zoom);

    return view;
  }

  public adjustZoomView(view: View, step: number): void {
    if (!view || !step) return;

    const maxZoom = view.getMaxZoom();
    const minZoom = view.getMinZoom();
    const previousZoom = view.getZoom();
    const currentZoom = previousZoom + step;
    if (currentZoom < minZoom || currentZoom > maxZoom) return;

    view.animate({
      zoom: currentZoom,
      duration: this.DEFAULT_DURATION,
    });
  }

  public goTo(
    view: View,
    coordinates?: Extent,
    zoom?: number,
    projectionName?: string
  ): void {
    if (!view) return;

    coordinates = coordinates ?? fromLonLat(this.center, this.PROJCS_NAME);

    const coordinatesReprojection =
      projectionName && projectionName !== this.PROJCS_NAME
        ? fromLonLat(coordinates, this.PROJCS_NAME)
        : coordinates;

    view.animate({
      center: coordinatesReprojection,
      zoom: zoom || this.defaultZoom,
      duration: this.DEFAULT_DURATION,
    });
  }

  public transformCoordinate(coordinates: Coordinate, source, destination) {
    const result = transform(coordinates, source, destination);
    return result;
  }

  public getCenterCoordinate(extent: Extent) {
    if (!extent) return;

    const x = (extent[0] + extent[2]) / 2;
    const y = (extent[1] + extent[3]) / 2;
    const coordinate = [x, y];
    return coordinate;
  }

  public getCenterCoordinateOfPolygon(polygon: Polygon) {
    const coordinates = polygon.getCoordinates();
    const turfPolygon = turf.polygon(coordinates as any);
    const center = turf.centerOfMass(turfPolygon);
    const centerCoordinates = center.geometry.coordinates;
    return centerCoordinates;
  }

  public getCenterCoordinateOfPolyline(polyline: LineString) {
    const coordinates = polyline.getCoordinates();
    const turfPolyline = turf.lineString(coordinates as any);
    const center = turf.centerOfMass(turfPolyline);
    const centerCoordinates = center.geometry.coordinates;
    return centerCoordinates;
  }

  //#endregion

  //#region Layer

  public initImageLayer(source: ImageSource): Image<ImageSource> {
    const layer = new Image({
      source: source,
      // maxResolution: this.MAX_RESOLUTION,
    });

    return layer;
  }

  public initTileLayer(source: TileSource): Tile<TileSource> {
    const layer = new Tile({
      source: source,
      // maxResolution: this.MAX_RESOLUTION,
    });

    return layer;
  }

  public initVectorLayer(
    source: VectorSource,
    style?: Style
  ): Vector<VectorSource> {
    const layer = new Vector({
      source: source,
      style: style ?? StyleConstant.DEFAULT_VECTOR_LAYER_STYLE,
      // maxResolution: this.MAX_RESOLUTION,
      zIndex: 1000,
    });

    return layer;
  }

  public initTrackingVectorLayer(
    source: VectorSource,
    style?: Style
  ): Vector<VectorSource> {
    const layer = new Vector({
      source: source,
    });

    return layer;
  }

  public initVectorImageLayer(
    source: VectorSource,
    style?: Style
  ): VectorImage<VectorSource> {
    const layer = new VectorImage({
      imageRatio: 2,
      source: source,
      style: style ?? StyleConstant.DEFAULT_VECTOR_LAYER_STYLE,
      opacity: 0,
    });

    return layer;
  }

  public initWardTileLayer(): Image<ImageSource> {
    this._wardTileSource = this._wardTileSource
      ? this._wardTileSource
      : this.initImageWMSSourceByCode(this.WARD_LAYER);

    const layer = this.initImageLayer(this._wardTileSource);
    layer.setOpacity(1);

    return layer;
  }

  public initRegionTileLayer(): Image<ImageSource> {
    this._regionTileSource = this._regionTileSource
      ? this._regionTileSource
      : this.initImageWMSSourceByCode(this.REGION_LAYER);

    const layer = this.initImageLayer(this._regionTileSource);
    layer.setOpacity(1);

    return layer;
  }

  public initWardTileLayerByWMTSCapabilities(
    WMTSCapabilities: any
  ): Image<ImageSource> {
    try {
      this._wardTileSource = this.initImageWMSSourceByCode(this.WARD_LAYER);

      const layer = this.initImageLayer(this._wardTileSource);
      layer.setOpacity(1);
      layer.unset('maxResolution');
      // layer.setMinResolution(this.MIN_RESOLUTION);
      return layer;
    } catch (error) {
      const layer = this.initWardTileLayer();
      layer.setOpacity(1);
      return layer;
    }
  }

  public initRegionTileLayerByWMTSCapabilities(
    WMTSCapabilities: any
  ): Image<ImageSource> {
    try {
      this._regionTileSource = this.initImageWMSSourceByCode(this.REGION_LAYER);

      const layer = this.initImageLayer(this._regionTileSource);
      layer.setOpacity(0);
      layer.unset('maxResolution');
      // layer.setMinResolution(this.MIN_RESOLUTION);
      return layer;
    } catch (error) {
      const layer = this.initRegionTileLayer();
      layer.setOpacity(1);
      return layer;
    }
  }

  public initDistrictVectorImageLayer(): VectorImage<VectorSource> {
    const source = this.initVectorSourceByCode(this.DISTRICT_LAYER, this.bbox);
    const layer = this.initVectorImageLayer(source);
    layer.unset('maxResolution');

    return layer;
  }

  public initWardVectorImageLayer(): VectorImage<VectorSource> {
    const source = this.initVectorSourceByCode(this.WARD_LAYER, this.bbox);
    const layer = this.initVectorImageLayer(source);
    layer.unset('maxResolution');

    return layer;
  }

  public initRegionVectorImageLayer(): VectorImage<VectorSource> {
    const source = this.initVectorSourceByCode(this.REGION_LAYER, this.bbox);
    const layer = this.initVectorImageLayer(source);
    layer.unset('maxResolution');

    return layer;
  }

  public filterTileSource(source: TileSource, expression: string) {
    if (!source) return;

    const tileWMSSource = source as TileWMS;
    tileWMSSource?.updateParams({
      CQL_FILTER: expression,
    });
  }

  public filterVectorImageSource(
    source: VectorSource,
    code: string,
    expression: string
  ) {
    if (!source) return;

    const url = `${this.GEOSERVER_OWS_API_URL}?service=WFS&version=1.1.0&request=GetFeature&typename=${this.WORK_SPACE_NAME}:${code}&outputFormat=application/json&srsname=${this.PROJCS_NAME}`;

    const newUrl = url + '&CQL_FILTER=' + expression;
    source.setUrl(newUrl);
    source.refresh();
  }

  public toggleLayer(
    map: Map,
    layer: Layer,
    isVisible: boolean,
    isPlanning: boolean = false
  ) {
    if (!layer) return;
    const isExisted = map.getAllLayers().some((mapLayer) => mapLayer === layer);
    if (!isExisted) {
      map.addLayer(layer);
    } else {
      layer?.setVisible(isVisible);
      if (isPlanning) {
        const opacity = layer.getOpacity();
        layer.setOpacity(opacity === 1 ? 0 : 1);
      }
    }
  }

  public getListShowLayerCode(layer: Layer) {
    if (!layer) return;

    const source = layer.getSource();
    const tileSource = source as TileWMS;
    if (!tileSource) return;

    const params = tileSource.getParams();
    const paramLayers = params['LAYERS'];
    if (!(paramLayers?.length >= 0)) return;

    const paramLayersArray = paramLayers
      .split(',')
      .filter((element) => element) as string[];
    return paramLayersArray;
  }

  public toggleTileLayer(
    layer: Layer,
    isVisible: boolean,
    layerCode: string,
    listLayerCode: string[]
  ) {
    if (!layer) return;
    const validListLayerCode = this.getValidListLayerCode(listLayerCode);

    const source = layer.getSource();
    const tileSource = source as TileWMS;
    if (!tileSource) return;

    const params = tileSource.getParams();
    const paramLayers = params['LAYERS'];
    if (!(paramLayers?.length >= 0)) return;

    const paramLayersArray = paramLayers
      .split(',')
      .filter((element) => element) as string[];
    let paramLayersArrayToggle = [];
    if (isVisible) {
      paramLayersArrayToggle = [...paramLayersArray, layerCode];
      paramLayersArrayToggle = validListLayerCode.filter((element) =>
        paramLayersArrayToggle.includes(element)
      );
    } else {
      paramLayersArrayToggle = paramLayersArray.filter(
        (element) => element !== layerCode
      );
    }

    tileSource.updateParams({
      LAYERS: paramLayersArrayToggle.join(','),
      CQL_FILTER: paramLayersArrayToggle
        .map((layer) => `DomainId='${this.domainId}'`)
        .join(';'),
    });
  }

  public toggleListTileLayer(
    layer: Layer,
    isVisible: boolean,
    listLayerCode: string[]
  ) {
    if (!layer) return;
    const validListLayerCode = this.getValidListLayerCode(listLayerCode);

    const source = layer.getSource();
    const tileSource = source as TileWMS;
    if (!tileSource) return;

    tileSource?.updateParams({
      LAYERS: isVisible ? validListLayerCode?.join(',') : '',
      CQL_FILTER: validListLayerCode
        .map((layer) => `DomainId='${this.domainId}'`)
        .join(';'),
    });
  }

  //#endregion

  //#region Source

  public initImageSourceFromArcgis(): ImageArcGISRest {
    const source = new ImageArcGISRest({
      url: this.GEOSERVER_WMS_API_URL,
      params: {},
      projection: this.PROJCS_NAME,
    });

    return source;
  }

  public initImageSourceByCode(code: string): ImageArcGISRest {
    const source = new ImageArcGISRest({
      ratio: 1,
      url: this.GEOSERVER_WMS_API_URL,
      params: {},
      projection: this.PROJCS_NAME,
    });

    return source;
  }

  public initImageWMSSourceByCode(code: string): ImageWMS {
    const layerName = this.WORK_SPACE_NAME + ':' + code;
    const source = new ImageWMS({
      ratio: 1,
      url: this.GEOSERVER_WMS_API_URL,
      params: {
        LAYERS: layerName,
        // BBOX?: bbox,
        CQL_FILTER: "ProvinceId='" + this.provinceId + "'",
      },
      serverType: 'geoserver',
      projection: this.PROJCS_NAME,
    });

    return source;
  }

  public initTileWMSSourceByCode(code: string): TileWMS {
    const layerName = this.WORK_SPACE_NAME + ':' + code;
    const source = new TileWMS({
      url: this.GEOSERVER_WMS_API_URL,
      params: {
        LAYERS: layerName,
        TILED: true,
      },
      transition: 0,
      serverType: 'geoserver',
      projection: this.PROJCS_NAME,
      cacheSize: 320,
      tileLoadFunction: this.tileLoadFunction.bind(this),
    });

    return source;
  }

  public initMultipleLayerTileWMSSourceByCode(listCode: string[]): TileWMS {
    const validListLayerCode = this.getValidListLayerCode(listCode);
    const source = new TileWMS({
      url: this.GEOSERVER_WMS_API_URL,
      params: {
        LAYERS: validListLayerCode.join(','),
        TILED: true,
        CQL_FILTER: "DomainId='" + this.domainId + "'",
      },
      transition: 0,
      serverType: 'geoserver',
      projection: this.PROJCS_NAME,
      cacheSize: 320,
      tileLoadFunction: this.tileLoadFunction.bind(this),
    });

    return source;
  }

  public initMultipleLayerImageWMSSourceByCode(listCode: string[]): ImageWMS {
    const validListLayerCode = this.getValidListLayerCode(listCode);
    const source = new ImageWMS({
      url: this.GEOSERVER_WMS_API_URL,
      params: {
        LAYERS: validListLayerCode.join(','),
        TILED: true,
        CQL_FILTER: "DomainId='" + this.domainId + "'",
      },
      serverType: 'geoserver',
      projection: this.PROJCS_NAME,
      imageLoadFunction: this.tileLoadFunction.bind(this),
    });

    return source;
  }

  public initWMTSCapabilities(WMTSCapabilities: any, code: string): TileSource {
    const options = optionsFromCapabilities(WMTSCapabilities, {
      layer: code,
      matrixSet: this.CUSTOM_GRID,
    });
    options.cacheSize = 320;
    const source = new WMTS(options);
    return source;
  }

  public initVectorSourceByCode(code: string, extent?: Extent): VectorSource {
    let url = `${this.GEOSERVER_OWS_API_URL}?service=WFS&version=1.1.0&request=GetFeature&typename=${this.WORK_SPACE_NAME}:${code}&outputFormat=application/json&srsname=${this.PROJCS_NAME}`;
    const params = [];
    if (this.provinceId)
      params.push(
        (code === this.DISTRICT_LAYER || code === this.WARD_LAYER
          ? "ProvinceId='" + this.provinceId
          : "DomainId='" + this.domainId) + "'"
      );
    if (extent)
      params.push('BBOX(SHAPE,' + extent + ",'" + this.PROJCS_NAME + "')");
    if (params.length > 0) url += '&CQL_FILTER=' + params.join(' AND ');

    const source = new VectorSource({
      format: new GeoJSON(),
      url: url,
      strategy: extent ? bbox : all,
    });

    return source;
  }

  public configureTilesOriginParam(
    source: TileSource,
    extent: number[],
    zoom: number = 0
  ) {
    if (!source) return;
    // // Khắc phục tình trạng lặp label trên layer
    // const tileCache = source['tileCache'];
    // if (!tileCache) return;

    // const listCache = tileCache
    //   .getValues()
    //   .map((element) => element.getTileCoord()[0]);
    // const listCacheUnique = [...new Set(listCache)];
    // if (listCacheUnique.includes(zoom)) return;

    const sourceTileWMS = source as TileWMS;
    sourceTileWMS.updateParams({
      TILESORIGIN: getBottomLeft(extent),
    });
  }

  public reloadTileByExtent(
    view: View,
    source: TileSource | ImageSource,
    extent: number[],
    type: DrawType
  ) {
    if (source instanceof TileSource) source.clear();
    source?.refresh();

    // if (!view || !source || !extent || !type) return;
    // if (source instanceof ImageSource) {
    //   source.refresh();
    //   return;
    // }

    // const tileCache = source['tileCache'];
    // if (!tileCache) return;

    // const projection = view.getProjection();
    // const tileGrid = source.getTileGridForProjection(projection);
    // const resolutions = tileGrid.getResolutions();
    // const cellSide = 20 * view.getResolution();

    // let bbox = extent as any;
    // if (type === DrawType.Point) {
    //   const circle = new Circle(extent, cellSide);
    //   bbox = circle.getExtent();
    // }

    // const grid = turf.pointGrid(bbox, cellSide);
    // grid.features.forEach((feature) => {
    //   const coordinates = feature.geometry.coordinates;
    //   resolutions.forEach((resolution) => {
    //     const tileKeys = tileGrid.getTileCoordForCoordAndResolution(
    //       coordinates,
    //       resolution
    //     );
    //     const key = tileKeys[0] + '/' + tileKeys[1] + '/' + tileKeys[2];
    //     if (tileCache?.containsKey(key)) {
    //       const imageTile = tileCache.get(key) as ImageTile;
    //       tileCache.remove(key);
    //       imageTile.setState(TileState.ERROR);
    //       imageTile.load();
    //     }
    //   });
    // });
  }

  //#endregion

  //#region Geolocation

  public initTrackPosition(view: View): Geolocation {
    if (!view) return;

    const geolocation = new Geolocation({
      trackingOptions: {
        enableHighAccuracy: true,
      },
      projection: view.getProjection(),
    });

    return geolocation;
  }

  //#endregion

  //#region Geometry

  public initCircleGeometry(
    coordinate: Coordinate,
    radius?: number,
    options?: any
  ): Circle {
    const circle = new Circle(
      coordinate,
      radius ?? this.INVALID_RANGE_RADIUS,
      options
    );
    return circle;
  }

  //#endregion

  //#region Format

  getWMTS(callback: (wmts: WMTSCapabilities) => void) {
    if (this._WMTS) {
      if (callback instanceof Function) callback(this._WMTS);
      return;
    }

    this.getWMTSCapabilities().subscribe((response) => {
      const parser = new WMTSCapabilities();
      this._WMTS = parser.read(response);
      this._validObjectLayers = this._WMTS?.Contents?.Layer?.map(
        (layer) => layer.Identifier
      );

      if (callback instanceof Function) callback(this._WMTS);
    });
  }

  getWMTSCapabilities() {
    const url =
      this.ARCGIS_WMTS_CAPABILITIES?.length > 0
        ? this.ARCGIS_WMTS_CAPABILITIES
        : this.GEOSERVER_WMTS_CAPABILITIES?.length > 0
          ? this.GEOSERVER_WMTS_CAPABILITIES
          : this.MAPPROXY_WMTS_CAPABILITIES;
    return this.http.get(url, { responseType: 'text' });
  }

  //#endregion

  //#region Feature

  public initFeature(geometry: Geometry): Feature {
    const feature = new Feature({
      geometry: geometry,
    });
    return feature;
  }

  public getFirstOrDefaultFeature(source: VectorSource): Feature {
    if (!source) return;

    const features = source.getFeatures();
    if (!features?.length) return;

    const feature = features[0];

    return feature;
  }

  public addFeature(source: VectorSource, feature: Feature) {
    if (!source || !feature) return;
    source.addFeature(feature);
  }

  public removeFeature(
    source: VectorSource,
    removeFeatureId?: string | number
  ) {
    if (!source) return;

    if (removeFeatureId) {
      const removeFeature = source.getFeatureById(removeFeatureId);
      source.removeFeature(removeFeature);
    } else {
      source.clear(true);
    }
  }

  public modifyFeature(
    source: VectorSource,
    feature: Feature,
    iconUrl: string,
    style?: Style
  ) {
    if (!source || !feature || !iconUrl) return;

    const featureId = feature.getId();
    const cloneFeature = feature.clone();
    cloneFeature.setId(featureId);
    if (!source || !featureId) return;

    cloneFeature.setStyle(
      style ??
        new Style({
          image: new Icon({
            src: iconUrl,
            // scale: 0.08,
          }),
        })
    );
    source.addFeature(cloneFeature);
  }

  public getDistrictPropertiesFeature(
    source: VectorSource,
    coordinate: Coordinate
  ): Area {
    if (!source || !coordinate) return;

    const features = source?.getFeaturesAtCoordinate(coordinate);
    if (!features?.length) return;

    const properties = features[0].getProperties();
    const districtProperties: Area = properties
      ? {
          code: properties.Code ?? properties.code,
          name: properties.Name ?? properties.name,
          type: properties.Level ?? properties.level_,
        }
      : null;

    return districtProperties;
  }

  public getWardPropertiesFeature(
    source: VectorSource,
    coordinate: Coordinate
  ): Area {
    if (!source || !coordinate) return;

    const features = source?.getFeaturesAtCoordinate(coordinate);
    if (!features?.length) return;

    const properties = features[0].getProperties();
    const wardProperties: Area = properties
      ? {
          code: properties.Code ?? properties.code,
          name: properties.Name ?? properties.name,
          type: properties.Level ?? properties.level_,
        }
      : null;

    return wardProperties;
  }

  //#region TurfJS

  public getIntersectFeature(
    source: VectorSource,
    feature: Feature
  ): Feature[] {
    const features: Feature[] = [];
    if (!source || !feature) return features;

    const drawingGeometry = feature.getGeometry();
    const extent = drawingGeometry.getExtent();
    const type = drawingGeometry.getType();

    let coordinatesArray: Coordinate[][];
    if (type === DrawType.Polygon) {
      const polygon = drawingGeometry as Polygon;
      coordinatesArray = polygon.getCoordinates();
    } else if (type === DrawType.Circle) {
      const circle = drawingGeometry as Circle;
      const polygon = fromCircle(circle);
      coordinatesArray = polygon.getCoordinates();
    }

    source.forEachFeatureIntersectingExtent(extent, (intersectingFeature) => {
      const geometry = intersectingFeature.getGeometry();
      const type = geometry.getType();

      if (type === DrawType.Polygon) {
        if (!coordinatesArray) return;
        const drawingPolygon = turf.polygon(coordinatesArray);

        const polygon = geometry as Polygon;
        const coordinatesPolygonArray = polygon.getCoordinates();

        const sourcePolygon = turf.polygon(coordinatesPolygonArray);

        const intersection = turf.intersect(drawingPolygon, sourcePolygon);
        if (intersection && intersectingFeature.getId() !== feature.getId()) {
          features.push(intersectingFeature);
        }
      } else if (type === DrawType.Point) {
        if (
          drawingGeometry.intersectsExtent(geometry.getExtent()) &&
          intersectingFeature.getId() !== feature.getId()
        ) {
          features.push(intersectingFeature);
        }
      } else if (type === DrawType.LineString) {
        let isContain = false;
        const lineString = geometry as LineString;
        if (drawingGeometry?.getType() === DrawType.LineString) {
          isContain = this.isLineStringContainsLineString(
            drawingGeometry as LineString,
            lineString
          );
        } else if (drawingGeometry?.getType() === DrawType.Polygon) {
          const polygon = drawingGeometry as Polygon;
          isContain =
            this.isLineStringIntersectPolygon(lineString, polygon) ||
            this.isLineStringWithinPolygon(lineString, polygon);
        } else {
          const circle = drawingGeometry as Circle;
          const polygon = fromCircle(circle);
          isContain =
            this.isLineStringIntersectPolygon(lineString, polygon) ||
            this.isLineStringWithinPolygon(lineString, polygon);
        }

        if (isContain && intersectingFeature.getId() !== feature.getId()) {
          features.push(intersectingFeature);
        }
      }
    });

    return features;
  }

  public unionPolygon(
    polygons: Polygon[] | MultiPolygon[]
  ): Polygon | MultiPolygon {
    if (!polygons?.length) return;
    if (polygons?.length === 1) return polygons[0];
    let union: any =
      polygons[0].getType() === DrawType.Polygon
        ? turf.polygon((polygons[0] as Polygon).getCoordinates())
        : turf.multiPolygon((polygons[0] as MultiPolygon).getCoordinates());
    for (const polygon of polygons) {
      if (polygon.getType() === DrawType.Polygon) {
        const currentPolygon = turf.polygon(
          (polygon as Polygon).getCoordinates()
        );
        union = turf.union(union, currentPolygon);
      } else {
        const currentMultiPolygon = turf.multiPolygon(
          (polygon as MultiPolygon).getCoordinates()
        );
        union = turf.union(union, currentMultiPolygon);
      }
    }
    const coordinates = union?.geometry?.coordinates;
    const type = union?.geometry?.type;
    if (!coordinates || !type) return;
    return type === DrawType.Polygon
      ? new Polygon(coordinates as Coordinate[][])
      : new MultiPolygon(coordinates as Coordinate[][][]);
  }

  public isPolygonWithinPolygon(
    childPolygon: Polygon | MultiPolygon,
    parentPolygon: Polygon | MultiPolygon
  ): boolean {
    let isInside = false;
    if (!childPolygon || !parentPolygon) return isInside;

    if (
      childPolygon.getType() === DrawType.Polygon &&
      parentPolygon.getType() === DrawType.Polygon
    ) {
      const turfChildPolygon = turf.polygon(
        (childPolygon as Polygon).getCoordinates()
      );
      const turfParentPolygon = turf.polygon(
        (parentPolygon as Polygon).getCoordinates()
      );
      isInside = turf.booleanWithin(turfChildPolygon, turfParentPolygon);
    } else {
      const turfChildMultiPolygon = turf.multiPolygon(
        (childPolygon as MultiPolygon).getCoordinates()
      );
      const turfParentMultiPolygon = turf.multiPolygon(
        (parentPolygon as MultiPolygon).getCoordinates()
      );
      isInside = turf.booleanWithin(
        turfChildMultiPolygon,
        turfParentMultiPolygon
      );
    }

    return isInside;
  }

  public isLineStringWithinPolygon(
    lineString: LineString,
    polygon: Polygon | MultiPolygon
  ): boolean {
    let isInside = false;
    if (!lineString || !polygon) return isInside;

    if (
      lineString.getType() === DrawType.LineString &&
      polygon.getType() === DrawType.Polygon
    ) {
      const turfLineString = turf.lineString(lineString.getCoordinates());
      const turfPolygon = turf.polygon((polygon as Polygon).getCoordinates());
      isInside = turf.booleanWithin(turfLineString, turfPolygon);
    } else {
      const turfLineString = turf.lineString(lineString.getCoordinates());
      const turfMultiPolygon = turf.multiPolygon(
        (polygon as MultiPolygon).getCoordinates()
      );
      isInside = turf.booleanWithin(turfLineString, turfMultiPolygon);
    }

    return isInside;
  }

  public isPolygonIntersectPolygon(
    childPolygon: Polygon,
    parentPolygon: Polygon
  ): boolean {
    if (!childPolygon || !parentPolygon) return false;

    const turfChildPolygon = turf.lineString(childPolygon.getCoordinates()[0]);
    const turfParentPolygon = turf.lineString(
      parentPolygon.getCoordinates()[0]
    );

    const points = turf.lineIntersect(turfChildPolygon, turfParentPolygon);
    return points?.features?.length > 0;
  }

  public isLineStringIntersectPolygon(
    lineString: LineString,
    polygon: Polygon
  ): boolean {
    if (!lineString || !polygon) return false;

    const turfLineString = turf.lineString(lineString.getCoordinates());
    const turfPolygon = turf.lineString(polygon.getCoordinates()[0]);

    const points = turf.lineIntersect(turfLineString, turfPolygon);
    return points?.features?.length > 0;
  }

  public isLineStringContainsLineString(
    lineString1: LineString,
    lineString2: LineString
  ): boolean {
    if (!lineString1 || !lineString2) return false;

    const turfLineString1 = turf.lineString(lineString1.getCoordinates());
    const turfLineString2 = turf.lineString(lineString2.getCoordinates());

    const result = turf.booleanContains(turfLineString1, turfLineString2);
    return result;
  }

  //#endregion

  //#endregion

  //#region Interaction

  public initDrawInteraction(
    source: VectorSource,
    type: DrawType,
    style?: Style
  ): Draw {
    let geometryFunction: GeometryFunction;
    let freehand: boolean;

    if (type === DrawType.Box) {
      type = DrawType.Circle;
      geometryFunction = createBox();
    }

    if (type === DrawType.CircleRadius) {
      type = DrawType.Circle;
    }

    if (type === DrawType.PolygonFreehand) {
      type = DrawType.Polygon;
      freehand = true;
    }

    if (type === DrawType.CircleChangeRadius) {
      return;
    }

    const draw = new Draw({
      source: source,
      type: type,
      geometryFunction: geometryFunction,
      freehand: freehand,
      stopClick: true,
      style: style,
    });

    return draw;
  }

  public initModifyInteraction(layer: Vector<VectorSource>): Modify {
    if (!layer) return;
    const source = layer.getSource();

    const modify = new Modify({
      hitDetection: layer,
      source: source,
    });

    return modify;
  }

  public initSnapInteraction(source: VectorSource): Snap {
    if (!source) return;

    const snap = new Snap({
      source: source,
    });

    return snap;
  }

  public clearInteractionsByType(map: Map, interaction: Interaction) {
    if (!map || !interaction) return;

    map.removeInteraction(interaction);
  }

  //#endregion

  //#region Overlay

  public createHelpTooltip(element: HTMLElement): Overlay {
    const helpTooltip = new Overlay({
      element: element,
      offset: [15, 0],
      positioning: 'center-left',
    });
    return helpTooltip;
  }

  public createMeasureTooltip(element: HTMLElement): Overlay {
    const measureTooltip = new Overlay({
      element: element,
      offset: [0, -15],
      positioning: 'bottom-center',
      stopEvent: false,
      insertFirst: false,
    });
    return measureTooltip;
  }

  public setStyleOverlay(element: HTMLElement) {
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

  public formatLength(line) {
    const length = getLength(line);
    let output;
    if (length > 100) {
      output = Math.round((length / 1000) * 100) / 100 + ' ' + 'km';
    } else {
      output = Math.round(length * 100) / 100 + ' ' + 'm';
    }
    return output;
  }

  public formatArea(polygon) {
    const area = getArea(polygon);
    let output;
    if (area > 10000) {
      output =
        Math.round((area / 1000000) * 100) / 100 + ' ' + 'km<sup>2</sup>';
    } else {
      output = Math.round(area * 100) / 100 + ' ' + 'm<sup>2</sup>';
    }
    return output;
  }

  //#endregion

  //#region Control

  initScaleLine(target: HTMLElement): ScaleLine {
    const scaleLine = new ScaleLine({
      target: target,
    });

    return scaleLine;
  }

  setStyleScaleLine(element: HTMLElement) {
    element.style.border = '1px solid #eee';
    element.style.borderTop = 'none';
    element.style.color = '#eee';
    element.style.fontSize = '10px';
    element.style.textAlign = 'center';
    element.style.margin = '1px';
    element.style.willChange = 'contents, width';
    element.style.transition = 'all 0.25s';
  }

  //#endregion

  //#region Data

  getLayerByAuth(wrapper: ImageWrapper, src: string) {
    const url = new URL(src);
    const layers = url.searchParams.get('LAYERS');
    if (layers === '') {
      wrapper.getImage()['src'] = this.BLANK_IMAGE_BASE64;
      return;
    } else {
      wrapper.getImage()['src'] = src;
    }
  }

  tileLoadFunction(imageTile: ImageTile, src: string) {
    const url = new URL(src);
    const layers = url.searchParams.get('LAYERS');
    if (layers === '') {
      imageTile.getImage()['src'] = this.BLANK_IMAGE_BASE64;
    } else {
      imageTile.getImage()['src'] = src + '&seq=' + new Date().getTime();
      // const browserType = this.basicService.detectBrowser();
      // if (!browserType.startsWith('Chrome') && !browserType.startsWith('Edg')) {
      //   imageTile.getImage()['src'] = src + '&seq=' + new Date().getTime();
      // } else {
      //   imageTile.getImage()['src'] = src;
      // }
    }
  }

  public getFeatureOfLayerById(
    dataId: string,
    layerCode: string,
    layerSubCode?: string
  ) {
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_DETAIL_DATA)
      .replace('{layer_code}', layerCode)
      .replace('{data_id}', dataId);

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.get(url);
  }

  public getZoningFeatureOfLayerById(
    featureId: string,
    layerCode: string,
    layerSubCode: string
  ) {
    let url = this.ITP_API_URL.concat(LayerConstant.LAYER_DETAIL_DATA)
      .replace('{layer_code}', layerCode)
      .replace('{data_id}', featureId);

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.get(url);
  }

  public getFeatureOfLayerByListId(
    listDataId: string[],
    layerData: LayerEditorModel
  ) {
    const data = {
      ids: listDataId,
      objClass: {
        code: layerData.code,
        name: layerData.name,
      },
    };
    const url = this.ITD_API_URL.concat(LayerConstant.LAYER_SEARCH_SPATIAL);
    return this.http.post(url, data);
  }

  public getZoningFeatureOfLayerByListId(
    listDataId: string[],
    layerData: LayerEditorModel
  ) {
    const data = {
      ids: listDataId,
      objClass: {
        code: layerData.code,
        name: layerData.name,
      },
    };
    const url = this.ITP_API_URL.concat(
      LayerConstant.LAYER_SEARCH_SPATIAL_ZONING
    );
    return this.http.post(url, data);
  }

  public updateFeatureToLayer(
    layerCode: string,
    layerSubCode: string,
    dataId: string,
    updateData
  ) {
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_UPDATE_DATA)
      .replace('{layer_code}', layerCode)
      .replace('{data_id}', dataId);

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.put(url, updateData);
  }

  public updateZoningFeatureToLayer(
    layerCode: string,
    layerSubCode: string,
    dataId: string,
    updateData
  ) {
    let url = this.ITP_API_URL.concat(LayerConstant.LAYER_UPDATE_DATA)
      .replace('{layer_code}', layerCode)
      .replace('{data_id}', dataId);

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.put(url, updateData);
  }

  public deleteFeatureFromLayer(
    layerCode: string,
    layerSubCode: string,
    featureId: string
  ) {
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_DELETE_DATA)
      .replace('{layer_code}', layerCode)
      .replace('{data_id}', featureId);

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.delete(url);
  }

  public deleteZoningFeatureFromLayer(
    layerCode: string,
    layerSubCode: string,
    featureId: string
  ) {
    let url = this.ITP_API_URL.concat(LayerConstant.LAYER_DELETE_DATA)
      .replace('{layer_code}', layerCode)
      .replace('{data_id}', featureId);

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.delete(url);
  }

  public exportDrawSearchDataToExcel(
    ids: string[],
    layerData: LayerEditorModel
  ) {
    const data = {
      ids: ids,
      objClass: layerData,
    };
    const url = this.ITD_API_URL.concat(
      LayerConstant.LAYER_SEARCH_SPATIAL_EXPORT_DATA
    );
    return this.http.post(url, data, { responseType: 'blob' });
  }

  public exportAttributeSearchDataToExcel(
    layerCode: string,
    layerSubCode: string,
    searchKey: string
  ) {
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_EXPORT_DATA)
      .replace('{layer_code}', layerCode)
      .replace('{searchKey}', searchKey);

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.get(url, { responseType: 'blob' });
  }

  public exportDrawSearchZoningDataToExcel(
    ids: string[],
    layerData: LayerEditorModel
  ) {
    const data = {
      ids: ids,
      objClass: layerData,
    };
    const url = this.ITP_API_URL.concat(
      LayerConstant.LAYER_SEARCH_SPATIAL_EXPORT_DATA_ZONING
    );
    return this.http.post(url, data);
  }

  public exportAttributeSearchZoningDataToExcel(
    layerCode: string,
    layerSubCode: string,
    searchKey: string
  ) {
    let url = this.ITP_API_URL.concat(LayerConstant.LAYER_EXPORT_DATA)
      .replace('{layer_code}', layerCode)
      .replace('{searchKey}', searchKey);

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.get(url, { responseType: 'blob' });
  }

  public getEnterpriseDpiByCode(code: string) {
    const url = this.ITD_API_URL.concat(
      LayerConstant.ENTERPRISE_DPI_GET_DETAIL_BY_CODE
    ).replace('{code}', code);

    return this.http.get(url);
  }

  public importFeatureByExcelToLayer(
    layerCode: string,
    layerSubCode: string,
    file: any
  ) {
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_IMPORT_DATA).replace(
      '{layer_code}',
      layerCode
    );

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    const formData = new FormData();
    formData.append('File', file);

    return this.http.post(url, formData);
  }

  public addFeatureToLayer(layerCode: string, layerSubCode: string, data) {
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_CREATE_DATA).replace(
      '{layer_code}',
      layerCode
    );

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');
    return this.http.post(url, data);
  }

  public addZoningFeatureToLayer(
    layerCode: string,
    layerSubCode: string,
    data
  ) {
    let url = this.ITP_API_URL.concat(LayerConstant.LAYER_CREATE_DATA).replace(
      '{layer_code}',
      layerCode
    );

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.post(url, data);
  }

  public getResultPlanning(
    planningCode: number,
    layersCode: LayerEditorModel[]
  ) {
    const data = {
      planningCode: planningCode,
      objClasses: layersCode,
    };

    const url = this.ITP_API_URL.concat(
      LayerConstant.LAYER_SEARCH_SPATIAL_ZONING_GET_RESULT
    );
    return this.http.post(url, data);
  }

  public getResultCurrentData(
    planningCode: number,
    layersCode: LayerEditorModel[]
  ) {
    const data = {
      planningCode: planningCode,
      objClasses: layersCode,
    };

    const url = this.ITP_API_URL.concat(
      LayerConstant.LAYER_SEARCH_SPATIAL_ZONING_GET_CURRENT_DATA
    );
    return this.http.post(url, data);
  }

  public getFeatureOfLayerByCode(
    code: string,
    layerCode: string,
    layerSubCode: string
  ) {
    let url = this.ITD_API_URL.concat(LayerConstant.LAYER_GET_LIST_DATA_BY_CODE)
      .replace('{layer_code}', layerCode)
      .replace('{code}', code);

    if (layerSubCode) url = url.replace('{layer_subCode}', layerSubCode);
    else url = url.replace('/{layer_subCode}', '');

    return this.http.get(url);
  }

  public getLinkTableByCode(
    tableCode: string,
    code: string,
    searchKey: string
  ) {
    const url = this.ITD_API_URL.concat(
      LayerConstant.LINK_TABLE_GET_LIST_BY_CODE
    )
      .replace('{table_code}', tableCode)
      .replace('{code}', code)
      .replace('{searchKey}', searchKey);

    return this.http.get(url);
  }

  public getLinkTableChildByCode(
    tableCode: string,
    code: string,
    childCode: string,
    searchKey: string
  ) {
    const url = this.ITD_API_URL.concat(
      LayerConstant.LINK_TABLE_CHILDS_GET_LIST_BY_CODE
    )
      .replace('{table_code}', tableCode)
      .replace('{code}', code)
      .replace('{childCode}', childCode)
      .replace('{searchKey}', searchKey);

    return this.http.get(url);
  }

  private getValidListLayerCode(listLayerCode) {
    const validListLayerCode = listLayerCode?.filter((layerCode) =>
      this._validObjectLayers?.find((validObjectLayer) =>
        validObjectLayer?.endsWith(':' + layerCode)
      )
    );
    return validListLayerCode;
  }

  private configMap() {
    if (!this.wkt) return;
    proj4.defs(this.PROJCS_NAME, this.wkt);
    register(proj4);
  }
  public exportResultToExcel(
    planningCode: number,
    layersCode: LayerEditorModel[]
  ) {
    const data = {
      planningCode: planningCode,
      objClasses: layersCode,
    };

    const url = this.ITP_API_URL.concat(
      LayerConstant.LAYER_SEARCH_SPATIAL_ZONING_EXPORT_RESULT_EXCEL
    );
    return this.http.post(url, data, { responseType: 'blob' });
  }
  public exportResultToDocx(
    planningCode: number,
    layersCode: LayerEditorModel[]
  ) {
    const data = {
      planningCode: planningCode,
      objClasses: layersCode,
    };

    const url = this.ITP_API_URL.concat(
      LayerConstant.LAYER_SEARCH_SPATIAL_ZONING_EXPORT_RESULT_DOC
    );
    return this.http.post(url, data, { responseType: 'blob' });
  }
  public exportResultToPDF(
    planningCode: number,
    layersCode: LayerEditorModel[]
  ) {
    const data = {
      planningCode: planningCode,
      objClasses: layersCode,
    };

    const url = this.ITP_API_URL.concat(
      LayerConstant.LAYER_SEARCH_SPATIAL_ZONING_EXPORT_RESULT_PDF
    );
    return this.http.post(url, data, { responseType: 'blob' });
  }
  //#endregion
}
