import { ElementRef, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { HttpClient, HttpHeaders } from "@angular/common/http";

import { Feature, Map, View } from 'ol';
import GeoJSON from 'ol/format/GeoJSON';
import { Layer, Image, Tile, Vector } from 'ol/layer';
import OSM from "ol/source/OSM";
import ImageWMS from 'ol/source/ImageWMS';
import VectorSource from 'ol/source/Vector';
import { Fill, Icon, RegularShape, Stroke, Style } from 'ol/style';
import { register } from 'ol/proj/proj4';
import { fromLonLat, transformExtent } from 'ol/proj';
import { bbox as bboxStrategy } from 'ol/loadingstrategy';

import proj4 from 'proj4';
import { Extent } from 'ol/extent';
import VectorImageLayer from "ol/layer/VectorImage";
import VectorLayer from "ol/layer/Vector";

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

  private _vectorOverlay: VectorLayer<VectorSource>;

  private _defaultFill: Fill;
  private _defaultStroke: Stroke;
  private _defaultRegularShape: RegularShape;
  private _defaultStyle: Style;

  //#endregion

  //#region Constructor

  constructor(private http: HttpClient) {
    proj4.defs(this.PROJCS_NAME, this.WKT);
    register(proj4);

    this._defaultFill = new Fill({
      color: 'rgba(0, 0, 255, 0)',
    });

    this._defaultStroke = new Stroke({
      color: 'rgba(0, 0, 255, 1.0)',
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

    this._defaultStyle = new Style({
      image: this._defaultRegularShape,
      fill: this._defaultFill,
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

    this._vectorOverlay = this.initVectorLayerByCode(new VectorSource()) as VectorLayer<VectorSource>;
    this._vectorOverlay.setZIndex(1000);
    map.addLayer(this._vectorOverlay);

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

  public initImageLayerByCode(code: string): Layer {
    const layerName = this.WORK_SPACE_NAME + ':' + code;
    const layer = new Image({
      source: this.initImageWMSSourceByCode(layerName),
      maxResolution: this.MAX_RESOLUTION,
    });

    return layer;
  }

  public initDistrictImageLayerByCode(): Layer {
    const layer = this.initImageLayerByCode('PC_Districts');
    layer.unset('maxResolution');
    layer.setMinResolution(this.MAX_RESOLUTION);

    return layer;
  }

  public initVectorLayerByCode(source: VectorSource, style?: Style): Layer {
    const vector = new Vector({
      source: source,
      style: style || this._defaultStyle,
      maxResolution: this.MAX_RESOLUTION,
    });

    return vector;
  }

  public initVectorImageLayer(vectorSource: VectorSource, style?: Style): VectorImageLayer<VectorSource> {
    const vectorLayer = new VectorImageLayer({
      imageRatio: 2,
      source: vectorSource,
      style: style || this._defaultStyle,
      maxResolution: this.MAX_RESOLUTION,
      opacity: 0,
    });

    return vectorLayer;
  }

  //#endregion

  //#region Source

  public initImageWMSSourceByCode(layerName: string): ImageWMS {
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

    const vectorSource = new VectorSource({
      format: new GeoJSON(),
      url: extent => (
        url.replace('{{bbox}}', extent.join(','))
      ),
      loader: function (extent, resolution, projection, success, failure) {
        var proj = projection.getCode();
        console.log(proj);

        var _url = url.replace('{{bbox}}', extent.join(','));
        var xhr = new XMLHttpRequest();
        xhr.open('GET', _url);
        var onError = function () {
          vectorSource.removeLoadedExtent(extent);
          failure();
        }
        xhr.onerror = onError;
        xhr.onload = function () {
          if (xhr.status == 200) {
            var features = vectorSource.getFormat().readFeatures(xhr.responseText);
            vectorSource.addFeatures(features as Feature[]);
            success(features as Feature[]);
          } else {
            onError();
          }
        }
        xhr.send();
      },
      strategy: bboxStrategy,
    });

    return vectorSource;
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

  public highlightFeature(feature: Feature, removeFeatureId?: string, style?: Style) {
    if (style) {
      this._vectorOverlay.setStyle(style);
    }

    if (removeFeatureId) {
      const removeFeature = this._vectorOverlay.getSource().getFeatureById(removeFeatureId);
      this._vectorOverlay.getSource().removeFeature(removeFeature);
    } else {
      const removeFeatures = this._vectorOverlay.getSource().getFeatures();
      removeFeatures.forEach(removeFeature => {
        this._vectorOverlay.getSource().removeFeature(removeFeature);
      });
    }

    if (feature) {
      this._vectorOverlay.getSource().addFeature(feature);
    }
  }

  //#endregion

  //#region Style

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

  //#endregion

}
