import { ElementRef, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { HttpClient, HttpHeaders } from "@angular/common/http";

import { Feature, Map, View } from 'ol';
import GeoJSON from 'ol/format/GeoJSON';
import { Layer, Image, Tile, Vector, VectorImage } from 'ol/layer';
import OSM from "ol/source/OSM";
import ImageWMS from 'ol/source/ImageWMS';
import VectorSource from 'ol/source/Vector';
import ImageSource from 'ol/source/Image';
import { Fill, Icon, RegularShape, Stroke, Style, Circle } from 'ol/style';
import { Draw } from 'ol/interaction';
import { Extent } from 'ol/extent';
import { register } from 'ol/proj/proj4';
import { fromLonLat, transformExtent } from 'ol/proj';
import { bbox as bboxStrategy } from 'ol/loadingstrategy';

import proj4 from 'proj4';
import { DrawType } from '../enums/drawType';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';

@Injectable({
  providedIn: "root",
})
export class MapServiceOL {
  //#region Constant

  private readonly MAIN_API_URL = environment.MAIN_API_URL;
  private readonly DITAGIS_API_URL = environment.ARCGIS_SXD_URL;
  private readonly WORK_SPACE_NAME = 'DOIT_DEV';
  private readonly GEOSERVER_WMS_API_URL = 'http://10.70.123.107:8080/geoserver/DOIT_DEV/wms';
  private readonly GEOSERVER_OWS_API_URL = 'http://10.70.123.107:8080/geoserver/DOIT_DEV/ows';
  private readonly PROJCS_NAME_DEFAULT = 'EPSG:4326';
  private readonly PROJCS_NAME = 'EPSG:8439';
  private readonly DEFAULT_ZOOM = 10;
  private readonly MIN_ZOOM = 10;
  private readonly MAX_ZOOM = 19;
  private readonly MAX_RESOLUTION = 25;
  private readonly DISTRICT_CODE = 'PC_Districts';
  private readonly WARD_CODE = 'DOIT_WARD';
  private readonly WKT: string =
    `PROJCS["${this.PROJCS_NAME}", 
      GEOGCS["${this.PROJCS_NAME}", 
        DATUM["Vietnam 2000", 
          SPHEROID["WGS 84", 6378137.0, 298.257223563, AUTHORITY["EPSG","7030"]], 
          TOWGS84[-191.90441429, -39.30318279, -111.45032835, 0.00928836, 0.01975479, -0.00427372, 0.252906278], 
          AUTHORITY["EPSG","6756"]
        ], 
        PRIMEM["Greenwich", 0.0, AUTHORITY["EPSG","8901"]], 
        UNIT["degree", 0.017453292519943295], 
        AXIS["Geodetic longitude", EAST], 
        AXIS["Geodetic latitude", NORTH], 
        AUTHORITY["EPSG","4756"]
      ], 
      PROJECTION["Transverse_Mercator"], 
      PARAMETER["central_meridian", 105.75], 
      PARAMETER["latitude_of_origin", 0.0], 
      PARAMETER["scale_factor", 0.9999], 
      PARAMETER["false_easting", 500000.0], 
      PARAMETER["false_northing", 0.0], 
      UNIT["m", 1.0], 
      AXIS["x", EAST], 
      AXIS["y", NORTH], 
      AUTHORITY["EPSG","8439"]
    ]`;

  //#endregion

  //#region Variable

  private _defaultFill: Fill;
  private _defaultStroke: Stroke;
  private _defaultRegularShape: RegularShape;
  private _defaultVectorLayerStyle: Style;

  private _defaultHighlightStyle: Style;

  private _defaultDrawStyle: Style;

  private _defaultModifyStyle: Style;
  private _defaultModifyHighlightFill: Fill;
  private _defaultModifyHighlightStyle: Style;

  //#endregion

  //#region Constructor

  constructor(private http: HttpClient) {
    proj4.defs(this.PROJCS_NAME, this.WKT);
    register(proj4);

    this._defaultFill = new Fill({
      color: 'rgba(0, 0, 255, 0)',
    });

    this._defaultStroke = new Stroke({
      color: 'rgba(0, 0, 255, 1)',
      width: 2,
    });

    this._defaultRegularShape = new RegularShape({
      fill: this._defaultFill,
      stroke: this._defaultStroke,
      radius: 25 / Math.SQRT2,
      radius2: 25,
      points: 4,
      angle: 0,
      scale: [0.75, 1],
    });

    this._defaultVectorLayerStyle = new Style({
      image: this._defaultRegularShape,
      fill: this._defaultFill,
      stroke: this._defaultStroke,
    });

    this._defaultHighlightStyle = this._defaultVectorLayerStyle;

    this._defaultDrawStyle = new Style({
      fill: new Fill({
        color: 'rgba(196, 229, 255, 0.3)',
      }),
      stroke: new Stroke({
        color: 'rgba(0, 143, 255, 1)',
        width: 2,
      }),
      image: new Circle({
        radius: 7,
        fill: new Fill({
          color: 'red',
        }),
        stroke: new Stroke({
          color: 'rgba(0, 0, 0, 1)',
          width: 2,
        })
      })
    });

    this._defaultModifyStyle = new Style({
      fill: new Fill({
        color: 'rgba(196, 229, 255, 0.3)',
      }),
      stroke: new Stroke({
        color: 'rgba(0, 143, 255, 1)',
        width: 2,
      }),
    });

    this._defaultModifyHighlightFill = new Fill({
      color: 'rgba(255, 255, 255, 1)',
    });

    this._defaultModifyHighlightStyle = new Style({
      image: this._defaultRegularShape,
      fill: this._defaultModifyHighlightFill,
      stroke: this._defaultStroke,
    });
  }

  //#endregion

  //#region Map

  public initDefaultMap(mapElementRef: ElementRef, mapView: View, options?: any): Map {
    const attributions = 'VNPT';
    const osmSource = new OSM({
      attributions: attributions
    });

    const map = new Map({
      view: mapView,
      layers: [
        new Tile({
          source: osmSource,
        }),
      ],
      target: mapElementRef?.nativeElement
    });

    return map;
  }

  //#endregion

  //#region View

  public initDefaultView(): View {
    const view = new View({
      projection: this.PROJCS_NAME,
      center: fromLonLat([106.7, 11.15], this.PROJCS_NAME),
      zoom: this.DEFAULT_ZOOM,
      minZoom: this.MIN_ZOOM,
      maxZoom: this.MAX_ZOOM,
    });

    return view;
  }

  //#endregion

  //#region Layer

  public initImageLayer(source: ImageSource): Image<ImageSource> {
    const layer = new Image({
      source: source,
      maxResolution: this.MAX_RESOLUTION,
    });

    return layer;
  }

  public initVectorLayer(source: VectorSource, style?: Style): Vector<VectorSource> {
    const layer = new Vector({
      source: source,
      style: style ?? this._defaultVectorLayerStyle,
      maxResolution: this.MAX_RESOLUTION,
    });

    return layer;
  }

  public initHighlighLayer(source: VectorSource, style?: Style): Vector<VectorSource> {
    const layer = this.initVectorLayer(source, style ?? this._defaultHighlightStyle);
    layer.setZIndex(1000);

    return layer;
  }

  public initDrawLayer(source: VectorSource, style?: Style): Vector<VectorSource> {
    const layer = this.initVectorLayer(source, style ?? this._defaultDrawStyle);
    layer.setZIndex(1000);

    return layer;
  }

  public initModifyLayer(source: VectorSource, style?: Style): Vector<VectorSource> {
    const layer = this.initVectorLayer(source, style ?? this._defaultModifyStyle);
    layer.setZIndex(1000);

    return layer;
  }

  public initVectorImageLayer(source: VectorSource, style?: Style): VectorImage<VectorSource> {
    const layer = new VectorImage({
      imageRatio: 2,
      source: source,
      style: style ?? this._defaultVectorLayerStyle,
      maxResolution: this.MAX_RESOLUTION,
      opacity: 0,
    });

    return layer;
  }

  public initDistrictImageLayer(): Image<ImageSource> {
    const source = this.initImageWMSSourceByCode(this.DISTRICT_CODE);
    const layer = this.initImageLayer(source);
    layer.unset('maxResolution');
    layer.setMinResolution(this.MAX_RESOLUTION);

    return layer;
  }

  public initWardImageLayer(): Image<ImageSource> {
    const source = this.initImageWMSSourceByCode(this.WARD_CODE);
    const layer = this.initImageLayer(source);
    // layer.unset('maxResolution');
    // layer.setMinResolution(this.MAX_RESOLUTION);

    return layer;
  }

  public initDistrictVectorImageLayer(): VectorImage<VectorSource> {
    const source = this.initVectorSourceByCode(this.DISTRICT_CODE);
    const layer = this.initVectorImageLayer(source);
    layer.unset('maxResolution');

    return layer;
  }

  public initWardVectorImageLayer(): VectorImage<VectorSource> {
    const source = this.initVectorSourceByCode(this.WARD_CODE);
    const layer = this.initVectorImageLayer(source);
    layer.unset('maxResolution');

    return layer;
  }

  //#endregion

  //#region Source

  public initImageWMSSourceByCode(code: string): ImageWMS {
    const layerName = this.WORK_SPACE_NAME + ':' + code;
    const source = new ImageWMS({
      url: this.GEOSERVER_WMS_API_URL,
      params: {
        'LAYERS': layerName,
      },
      ratio: 1,
      serverType: 'geoserver',
      projection: this.PROJCS_NAME,
      // imageLoadFunction: this.getLayerByAuth,
    });

    return source;
  }

  public initVectorSourceByCode(code: string, extent?: Extent): VectorSource {
    const url = `${this.GEOSERVER_OWS_API_URL}?service=WFS&version=1.1.0&request=GetFeature&typename=${this.WORK_SPACE_NAME}:${code}&outputFormat=application/json&srsname=${this.PROJCS_NAME}&bbox=${extent ? extent.join(',') : '{{bbox}}'},${this.PROJCS_NAME}`;

    const source = new VectorSource({
      format: new GeoJSON(),
      url: extent => (
        url.replace('{{bbox}}', extent.join(','))
      ),
      loader: function (extent, resolution, projection, success, failure) {
        var proj = projection.getCode();

        var _url = url.replace('{{bbox}}', extent.join(','));
        var xhr = new XMLHttpRequest();
        xhr.open('GET', _url);
        var onError = function () {
          source.removeLoadedExtent(extent);
          failure();
        }
        xhr.onerror = onError;
        xhr.onload = function () {
          if (xhr.status == 200) {
            var features = source.getFormat().readFeatures(xhr.responseText);
            source.addFeatures(features as Feature[]);
            success(features as Feature[]);
          } else {
            onError();
          }
        }
        xhr.send();
      },
      strategy: bboxStrategy,
    });

    return source;
  }

  //#endregion

  //#region Feature

  public toggleImageLayer(layer: Layer, isVisible: boolean) {
    layer?.setVisible(isVisible);
  }

  public handleClickFeature(features: Feature[]) {
    features.forEach(feature => {
      // console.log(feature);
    });
  }

  public addHighlightFeature(layer: Vector<VectorSource>, feature: Feature) {
    if (!layer || !feature) return;
    layer.getSource().addFeature(feature);
  }

  public removeHighlightFeature(layer: Vector<VectorSource>, removeFeatureId?: string) {
    if (!layer) return;

    if (removeFeatureId) {
      const removeFeature = layer.getSource().getFeatureById(removeFeatureId);
      layer.getSource().removeFeature(removeFeature);
    } else {
      const removeFeatures = layer.getSource().getFeatures();
      removeFeatures.forEach(removeFeature => {
        layer.getSource().removeFeature(removeFeature);
      });
    }
  }

  public clearDrawFeature(layer: Vector<VectorSource>) {
    if (!layer) return;

    const removeFeatures = layer.getSource().getFeatures();
    removeFeatures.forEach(removeFeature => {
      layer.getSource().removeFeature(removeFeature);
    });
  }

  public modifyFeature(layer: Vector<VectorSource>, feature: Feature): Feature {
    if (!layer || !feature) return;

    layer.getSource().addFeature(feature);
  }

  public isDistrictFeature(feature: Feature): boolean {
    if (!feature) return false;
    const id = feature.getId();
    return id?.toString()?.startsWith(this.DISTRICT_CODE + '.');
  }

  public isWardFeature(feature: Feature): boolean {
    if (!feature) return false;
    const id = feature.getId();
    return id?.toString()?.startsWith(this.WARD_CODE + '.');
  }

  public getDistrictProperties(features: Feature[]): any {
    if (!features.length) return;
    const feature = features.find(feature => {
      const id = feature.getId();
      return id?.toString()?.startsWith(this.DISTRICT_CODE + '.');
    });

    const properties = feature?.getProperties();
    const districtProperties = properties ? {
      code: properties.Code,
      name: properties.Name,
      type: properties.Level
    } : null;

    return districtProperties;
  }

  public getWardProperties(features: Feature[]): any {
    if (!features.length) return;
    const feature = features.find(feature => {
      const id = feature.getId();
      return id?.toString()?.startsWith(this.WARD_CODE + '.');
    });

    const properties = feature?.getProperties();
    const wardProperties = properties ? {
      code: properties.Code,
      name: properties.Name,
    } : null;

    return wardProperties;
  }

  //#endregion

  //#region Interaction

  public initDrawInteraction(source: VectorSource, type: DrawType): Draw {
    const draw = new Draw({
      source: source,
      type: type,
    });

    return draw;
  }

  //#endregion

  //#region Data

  getLayerByAuth(wrapper, src) {
    const client = new XMLHttpRequest();
    client.responseType = 'blob';
    client.open('GET', src);
    client.setRequestHeader("Authorization", "admin");
    client.onload = function () {
      const urlData = URL.createObjectURL(client.response);
      if (wrapper.getImage()) {
        wrapper.getImage()['src'] = urlData;
      }
    };
    client.send();
  }

  getListLayer() {
    const client = new XMLHttpRequest();
    client.responseType = 'json';
    client.open('GET', 'http://10.70.123.107:8080/geoserver/rest/workspaces/DOIT_DEV/layers.json');
    client.setRequestHeader("Authorization", "admin");
    client.onload = function () {
      console.log(client.response);

    };
    client.send();
  }

  public getFeatureOfLayerById(
    featureId: string,
    layerCode: string,
    layerSubCode?: string
  ) {
    let url = this.MAIN_API_URL
      .concat(LayerConstant.LAYER_DETAIL_DATA)
      .replace("{layer_code}", layerCode)
      .replace("{data_id}", featureId);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }

  //#endregion

}
