import { ElementRef, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import { ShapeModel } from "@shared/models/global.model";
import { LayerConstant } from "@core/constant/api-main/Layer_Constant";
import { MapDefaultConfig } from "../map-config.constant";
import {
  LayerEditorModel,
  LayerListModel,
} from "@shared/models/layerlist.model";
import config from "@arcgis/core/config.js";
import { District } from "../constants/district.const";
import Map from "@arcgis/core/Map";
import Basemap from "@arcgis/core/Basemap";
import MapView from "@arcgis/core/views/MapView";
import Draw from "@arcgis/core/views/draw/Draw";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import BasemapToggle from "@arcgis/core/widgets/BasemapToggle";
import Zoom from "@arcgis/core/widgets/Zoom";
import ScaleBar from "@arcgis/core/widgets/ScaleBar";
import Graphic from "@arcgis/core/Graphic";
import PopupTemplate from "@arcgis/core/PopupTemplate";
import { SpatialReference, Point, Polygon } from "@arcgis/core/geometry";
import Circle from "@arcgis/core/geometry/Circle";
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils";
import { TranslateService } from "@ngx-translate/core";
import MapImageLayer from "@arcgis/core/layers/MapImageLayer";
import WebTileLayer from "@arcgis/core/layers/WebTileLayer";
import Locate from "@arcgis/core/widgets/Locate";
import Query from "@arcgis/core/rest/support/Query";
import QueryTask from "@arcgis/core/tasks/QueryTask";
import * as projection from "@arcgis/core/geometry/projection";
import { Basic } from "@app/core/lib/basic";
import PictureMarkerSymbol from "@arcgis/core/symbols/PictureMarkerSymbol";
import * as watchUtils from "@arcgis/core/core/watchUtils";
import * as geometryEngine from "@arcgis/core/geometry/geometryEngine";
import { MapLib } from "@app/core/lib/map";
import Measurement from "@arcgis/core/widgets/Measurement";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol";
import LineSymbolMarker from "@arcgis/core/symbols/LineSymbolMarker";
import { Constant } from "@app/core/constant/api-main/Constant";

@Injectable({
  providedIn: "root",
})
export class MapService {
  mainApiUrl = environment.MAIN_API_URL;
  ditagisApiUrl = environment.ARCGIS_SXD_URL;

  map?: Map;
  mapView?: MapView;
  mapOptions?: any = {};
  _locate?: Locate;
  _drawTool?: Draw;
  _drawGraphic?: Graphic;
  _searchSpatialGraphic?: Graphic[] = [];
  _importExcelDataGraphic?: Graphic[] = [];
  _multiTypeGraphics?: Graphic[] = [];
  _searchByRadiusGraphic?: Graphic;
  allImageLayers: MapImageLayer;
  highlightLayer?: Graphic;
  _dragGraphic?: Graphic;
  _maskGraphic?: Graphic;
  _pointMarkerGraphic?: Graphic;
  _dragEvent: any;
  resultOfClickData: any;
  beginScale: any;

  wkt: string = `PROJCS[${environment.PROJCS.NAME},
            GEOGCS["GCS_VN_2000",
            DATUM["D_Vietnam_2000",SPHEROID["WGS_1984",6378137.0,298.257223563]],
            PRIMEM["Greenwich",0.0],
            UNIT["Degree",0.0174532925199433]],
            PROJECTION["Transverse_Mercator"],
            PARAMETER["False_Easting",500000.0],
            PARAMETER["False_Northing",0.0],
            PARAMETER["Central_Meridian",${environment.PROJCS.CENTRAL_MERIDIAN}],
            PARAMETER["Scale_Factor",0.9999],
            PARAMETER["Latitude_Of_Origin",0.0],
            UNIT["Meter",1.0]
          ]`;

  constructor(public translate: TranslateService, private http: HttpClient) {}
  //#region Arcgis Javascript API Services
  //#region Initmap and Widgets
  public initDefaultMap(mapElementRef?: ElementRef, options?: any): void {
    // IMPORTANT: the directory path may be different between your product app and your dev app
    config.assetsPath = MapDefaultConfig.assetsPath.dev;
    // let basemap = this.initBasemapByUrl(MapDefaultConfig.basemapConfig.mapbox, MapDefaultConfig.basemapConfig.iconUrl, MapDefaultConfig.basemapConfig.name)

    this.map = new Map({
      basemap: MapDefaultConfig.defaultMapSettings.basemapId,
      // basemap: basemap
    });

    if (options) {
      this.mapOptions.showZoom =
        typeof options.showZoom === "boolean" ? options.showZoom : true;
      this.mapOptions.showBasemapToggle =
        typeof options.showBasemapToggle === "boolean"
          ? options.showBasemapToggle
          : true;
      this.mapOptions.showScalebar =
        typeof options.showScalebar === "boolean" ? options.showScalebar : true;
    } else {
      this.mapOptions.showZoom = true;
      this.mapOptions.showBasemapToggle = true;
      this.mapOptions.showScalebar = true;
    }

    this.mapView = new MapView({
      map: this.map,
      center: [
        MapDefaultConfig.defaultMapSettings.centerLon,
        MapDefaultConfig.defaultMapSettings.centerLat,
      ],
      zoom: MapDefaultConfig.defaultMapSettings.zoomLevel,
      container: mapElementRef?.nativeElement,
      highlightOptions: {
        color: [255, 241, 58],
        fillOpacity: 0.4,
      },
      ui: {
        components: ["attribution"],
      }
    });

    this.mapView.constraints = {
      minZoom: 10,
      maxZoom: 19,
    };
  }

  public initMeasurement(): Measurement {
    var measure = new Measurement({
      view: this.mapView,
    });
    return measure;
  }

  public initBasemapByUrl(
    url: string,
    imgUrl: string,
    basemapName: string
  ): Basemap {
    var tiledLayer = new WebTileLayer({
      urlTemplate: url,
    });

    let basemap = new Basemap({
      baseLayers: [tiledLayer],
      thumbnailUrl: imgUrl,
      title: basemapName,
      id: basemapName,
    });
    return basemap;
  }

  public initAllImageLayers(sublayerIds: number[]) {
    if (this.allImageLayers) this.map.remove(this.allImageLayers);

    let sublayersToShow = sublayerIds.sort(function (a, b) {
      return b - a;
    }); //fix dynamicLayer error
    let sublayersConfig = [];
    for (let i of sublayersToShow) {
      sublayersConfig.push({
        id: i,
        visible: false,
        fields: ["Id"],
      });
    }

    this.allImageLayers = new MapImageLayer({
      url: MapDefaultConfig.arcgisServerSettings.imageLayerUrl,
      // imageMaxHeight: 256,
      // imageMaxWidth: 256,
      sublayers: sublayersConfig,
    });
    this.map.add(this.allImageLayers);
    return this.allImageLayers;
  }

  public addAllMapWidgets(): void {
    const basemapToggle = new BasemapToggle({
      view: this.mapView,
      nextBasemap:
        MapDefaultConfig.defaultMapSettings.widgets.basemapToggle.nextBasemap,
    });

    const zoom = new Zoom({
      view: this.mapView,
    });

    const scaleBar = new ScaleBar({
      view: this.mapView,
      unit: "dual",
      style: "ruler",
    });

    if (this.mapOptions.showBasemapToggle)
      this.mapView?.ui.add(
        basemapToggle,
        MapDefaultConfig.defaultMapSettings.widgets.basemapToggle.position
      );
    if (this.mapOptions.showZoom)
      this.mapView?.ui.add(
        zoom,
        MapDefaultConfig.defaultMapSettings.widgets.zoom.position
      );
    if (this.mapOptions.showScalebar)
      this.mapView?.ui.add(
        scaleBar,
        MapDefaultConfig.defaultMapSettings.widgets.scaleBar.position
      );
  }

  public async zoomToLayerExtent(layer: FeatureLayer): Promise<void> {
    this.mapView?.goTo(await layer.queryExtent());
  }

  public reloadView() {
    // this.mapView.extent = this.mapView.extent;
    this.mapView.goTo({
      center: this.mapView.center,
      zoom: this.mapView.zoom,
    });
  }

  public spatialReferenceVn2000BDG() {
    return new SpatialReference({ wkt: this.wkt });
  }

  public backToHome() {
    this.mapView.goTo({
      center: [
        MapDefaultConfig.defaultMapSettings.centerLon,
        MapDefaultConfig.defaultMapSettings.centerLat,
      ],
      zoom: MapDefaultConfig.defaultMapSettings.zoomLevel,
    });
  }

  public locate(callback) {
    this._locate = new Locate({
      viewModel: {
        // autocasts as new LocateViewModel()
        view: this.mapView,
      },
    });
    this._locate.locate();
    this._locate.on("locate", (e) => {
      callback(e);
    });
  }

  public cancelLocate() {
    this._locate.cancelLocate();
  }

  public zoomIn() {
    this.mapView.zoom = ++this.mapView.zoom;
  }

  public zoomOut() {
    this.mapView.zoom = --this.mapView.zoom;
  }

  public createPopupContent(layername: string, data: object) {
    let content = `
      <table class="table table-borderless popup-table">
        <tbody>
      `;
    for (const [key, value] of Object.entries(data)) {
      if (key != "shape") {
        content += `<tr>
          <td class="popup-content-title"><b>${this.translate.instant(
            "data-management-" + key
          )}</b>:</td>`;

        if (!value) {
          content += `<td class="popup-content-title"><i>${this.translate.instant(
            "global_no-infor"
          )}</i></td>
            </tr>`;
        } else if (typeof value == "string" || typeof value == "number") {
          content += `<td class="popup-content-title">${value + ""}</td>
            </tr>`;
        } else {
          content += `<td class="popup-content-title">${value.name}</td>
            </tr>`;
        }
      }
    }
    content += `</tbody>
      </table>`;

    const popupTemplate = new PopupTemplate({
      title: "Thông tin lớp" + layername,
      outFields: ["*"],
      content: content,
    });

    return popupTemplate;
  }

  public listenZoomEnd(view: any, callback) {
    watchUtils.when(view, "interacting", function () {
      this.beginScale = view.get("scale");
    });

    watchUtils.when(view, "stationary", function () {
      const currentScale = view.get("scale");
      if (currentScale !== this.beginScale) {
        callback();
      }
    });
  }

  //#endregion

  //#region Map Event
  public onClickGetCoord(callback) {
    let view = this.mapView;
    let spatialRef = this.spatialReferenceVn2000BDG();
    view.on(
      "click",
      function (evt) {
        var screenPoint = evt.screenPoint;
        this.transformProjectionPoint(
          [evt.mapPoint.longitude, evt.mapPoint.latitude],
          SpatialReference.WGS84,
          spatialRef,
          (coord) => {
            callback(coord);
          }
        );
      }.bind(this)
    );
  }

  public onClick(callback) {
    let view = this.mapView;
    view.on(
      "click",
      function (evt) {
        var screenPoint = evt.screenPoint;
        view.hitTest(screenPoint).then(
          function (response) {
            if (response.results.length) {
              var firstLayer = response.results[0];
              if (firstLayer.graphic.geometry) {
                var geometry = firstLayer.graphic.geometry;
                //highlight feature
                this.highlightFeature(geometry);
                //callback result
                var _graphic = response.results[0].graphic;

                if (_graphic.attributes)
                  _graphic.attributes.Id = _graphic.attributes.Id.replace(
                    "{",
                    ""
                  )
                    .replace("}", "")
                    .toLowerCase();
                callback(_graphic.attributes);
              } else {
                callback(null);
              }
            } else {
              callback(null);
            }
          }.bind(this)
        );
      }.bind(this)
    );
  }

  /**await, async, for loop*/
  public async queryEachLayer(evt, selectedLayer, zoom: number) {
    this.resultOfClickData = null;
    var query = new Query();
    query.geometry = evt.mapPoint;
    query.spatialRelationship = MapDefaultConfig.queryOptions.relationship;
    query.units = MapDefaultConfig.queryOptions.units;
    query.outFields = MapDefaultConfig.queryOptions.outFields;
    query.returnGeometry = MapDefaultConfig.queryOptions.returnGeometry;
    selectedLayer = Basic.sort(selectedLayer, "mapImageId", "asc");
    if (zoom <= 13)
      query.distance = MapDefaultConfig.queryOptions.distanceByZoom.from13;
    if (zoom == 14)
      query.distance = MapDefaultConfig.queryOptions.distanceByZoom.from14;
    if (zoom == 15)
      query.distance = MapDefaultConfig.queryOptions.distanceByZoom.from15;
    if (zoom == 16)
      query.distance = MapDefaultConfig.queryOptions.distanceByZoom.from16;
    if (zoom == 17)
      query.distance = MapDefaultConfig.queryOptions.distanceByZoom.from17;
    if (zoom == 18)
      query.distance = MapDefaultConfig.queryOptions.distanceByZoom.from18;
    if (zoom > 18)
      query.distance = MapDefaultConfig.queryOptions.distanceByZoom.from19toMax;
    for (let item of selectedLayer) {
      var queryTask = new QueryTask({
        url:
          MapDefaultConfig.arcgisServerSettings.imageLayerUrl +
          "/" +
          item.mapImageId,
      });
      if (this.resultOfClickData) return this.resultOfClickData;
      await queryTask
        .execute(query)
        .then(
          function (results) {
            if (results.features[0]) {
              let id = results.features[0].attributes.Id.replace("{", "")
                .replace("}", "")
                .toLowerCase();
              this.resultOfClickData = {
                layer: item,
                featureId: id,
                geometry: results.features[0].geometry,
              };
            }
          }.bind(this)
        )
        .catch((err) => {
          this.resultOfClickData = null;
        });
    }
    return this.resultOfClickData;
  }

  /**await, async, for loop, concurrently = PromiseAll*/
  public async queryEachLayerConcurrently(evt, selectedLayer) {
    this.resultOfClickData = null;
    let returnData = [];
    var query = new Query();
    query.geometry = evt.mapPoint;
    query.spatialRelationship = MapDefaultConfig.queryOptions.relationship;
    query.distance = MapDefaultConfig.queryOptions.distance;
    query.units = MapDefaultConfig.queryOptions.units;
    query.outFields = MapDefaultConfig.queryOptions.outFields;
    query.returnGeometry = MapDefaultConfig.queryOptions.returnGeometry;
    selectedLayer = Basic.sort(selectedLayer, "mapImageId", "asc");

    let fnPromise = [];
    for (let item of selectedLayer) {
      var queryTask = new QueryTask({
        url:
          MapDefaultConfig.arcgisServerSettings.imageLayerUrl +
          "/" +
          item.mapImageId,
      });
      fnPromise.push(queryTask.execute(query));
    }

    await Promise.all(fnPromise)
      .then(
        function (results) {
          for (let data of results) {
            if (data.features[0]) {
              returnData.push(data.features[0].attributes);
            } else returnData.push(null);
          }
        }.bind(this)
      )
      .catch((err) => {});

    return returnData;
  }

  public highlightFeature(geometry) {
    let symbol;
    if (geometry.type === "polygon") {
      symbol = MapDefaultConfig.highlightFeature.polygon;
    } else if (geometry.type === "point") {
      symbol = MapDefaultConfig.highlightFeature.point;
    }
    if (this.highlightLayer) this.mapView.graphics.remove(this.highlightLayer);
    this.highlightLayer = new Graphic({
      geometry: geometry,
      symbol: symbol,
    });
    this.mapView.graphics.add(this.highlightLayer);
  }

  public highlightFeatureByShape(shape: ShapeModel) {
    let type = shape.type;
    let coord = shape.coordinates;
    let symbol =
      type == "Point"
        ? MapDefaultConfig.highlightFeature.point
        : MapDefaultConfig.highlightFeature.polygon;
    let geometry;
    if (type === "Polygon") {
      geometry = new Polygon({
        hasZ: false,
        hasM: false,
        rings: coord,
        spatialReference: this.spatialReferenceVn2000BDG(),
      });
    } else {
      geometry = {
        type: "point",
        x: coord[0],
        y: coord[1],
        spatialReference: this.spatialReferenceVn2000BDG(),
      };
    }
    this.removeHighlightFeature();
    this.highlightLayer = new Graphic({
      geometry: geometry,
      symbol: symbol,
    });
    this.mapView.graphics.add(this.highlightLayer);
  }

  public returnPointGeometryByShape(shape: ShapeModel) {
    let type = shape.type;
    let coord = shape.coordinates;
    let geometry;
    if (type === "Point") {
      geometry = {
        type: "point",
        x: coord[0],
        y: coord[1],
        spatialReference: this.spatialReferenceVn2000BDG(),
      };
      return geometry;
    } else return null;
  }

  public removeHighlightFeature() {
    if (this.highlightLayer) this.mapView.graphics.remove(this.highlightLayer);
  }

  public initDistrictBasemapImage() {
    let basemapImage = new MapImageLayer({
      url:
        MapDefaultConfig.arcgisServerSettings.administrativeUrl +
        "/district/MapServer",
    });
    this.map.add(basemapImage);
    return basemapImage;
  }

  public initQHPKSDDBasemapImage(token: string) {
    let basemapImage = new MapImageLayer({
      url: MapDefaultConfig.basemapSettings.QHPK_SDD,
      customParameters: {
        token: token,
      },
    });
    this.map.add(basemapImage);
    return basemapImage;
  }

  public initWardBasemapImage() {
    let basemapImage = new MapImageLayer({
      url:
        MapDefaultConfig.arcgisServerSettings.administrativeUrl +
        "/ward/MapServer",
    });
    this.map.add(basemapImage);
    return basemapImage;
  }

  public initWardFeatureLayer() {
    var featureLayer = new FeatureLayer({
      url:
        MapDefaultConfig.arcgisServerSettings.administrativeUrl +
        "/ward/FeatureServer/0",
      outFields: MapDefaultConfig.arcgisServerSettings.fields,
    });
    return featureLayer;
  }

  public initFeatureLayer(url) {
    var featureLayer = new FeatureLayer({
      url: url,
      outFields: MapDefaultConfig.arcgisServerSettings.fields,
    });
    return featureLayer;
  }

  public zoomToLayer(layer) {
    let view = this.mapView;
    layer.when(function () {
      view.goTo(layer.fullExtent);
    });
  }

  public zoomToPoint(shape: ShapeModel, zoom: number) {
    var point = new Point({
      latitude: shape.coordinates[1],
      longitude: shape.coordinates[0],
      spatialReference: this.spatialReferenceVn2000BDG(),
    });

    var options = MapDefaultConfig.animationOptions;

    projection.load().then(
      function () {
        let coord = projection.project(point, SpatialReference.WGS84);
        this.mapView.goTo(
          {
            center: [coord["x"], coord["y"]],
            zoom: zoom,
          },
          options
        );
      }.bind(this)
    );
  }

  public promiseZoomToPoint(shape: ShapeModel, zoom: number, callback) {
    var point = new Point({
      latitude: shape.coordinates[1],
      longitude: shape.coordinates[0],
      spatialReference: this.spatialReferenceVn2000BDG(),
    });

    var options = MapDefaultConfig.animationOptions;

    projection.load().then(
      function () {
        let coord = projection.project(point, SpatialReference.WGS84);
        this.mapView
          .goTo(
            {
              center: [coord["x"], coord["y"]],
              zoom: zoom,
            },
            options
          )
          .then(function (e) {
            callback(e);
          });
      }.bind(this)
    );
  }

  public zoomToPolygon(shape: ShapeModel, zoom: number) {
    var polygon = new Polygon({
      rings: shape.coordinates,
      spatialReference: this.spatialReferenceVn2000BDG(),
    });

    var options = MapDefaultConfig.animationOptions;

    projection.load().then(
      function () {
        let coord = projection.project(
          polygon.centroid,
          SpatialReference.WGS84
        );
        this.mapView.goTo(
          {
            center: [coord["x"], coord["y"]],
            zoom: zoom,
          },
          options
        );
      }.bind(this)
    );
  }

  public resetDraw() {
    this.mapView.graphics.remove(this._drawGraphic);
    if (this._drawTool) this._drawTool.reset();
  }

  public clearDraw() {
    this.mapView.graphics.remove(this._drawGraphic);
  }

  public getGeometryFromCoordinates(coord: number[]) {
    const point = {
      type: "point",
      x: coord[0],
      y: coord[1],
      spatialReference: this.spatialReferenceVn2000BDG(),
    };
    let graphic = new Graphic({
      geometry: point,
    });
    return graphic.geometry;
  }

  public drawPoint(callback) {
    if (!this._drawTool) {
      this._drawTool = new Draw({
        view: this.mapView,
      });
    }

    let action = this._drawTool.create("point", { mode: "click" });

    action.on("cursor-update", (evt) => {
      this.createPointGraphic(evt.coordinates);
    });

    action.on(
      "draw-complete",
      function (evt) {
        let spatialRef = this.spatialReferenceVn2000BDG();

        let lnglatArr = webMercatorUtils.xyToLngLat(
          evt.vertices[0][0],
          evt.vertices[0][1]
        );

        let geometry = this.createPointGraphic(evt.coordinates);

        this.transformProjectionPoint(
          lnglatArr,
          SpatialReference.WGS84,
          spatialRef,
          (coord) => {
            callback(coord, geometry);
          }
        );
      }.bind(this)
    );
  }

  public xyToLnglat(x, y) {
    let lnglatArr = webMercatorUtils.xyToLngLat(x, y);
    return lnglatArr;
  }

  public drawPolygon(type, callback) {
    if (!this._drawTool) {
      this._drawTool = new Draw({
        view: this.mapView,
      });
    }

    let action = this._drawTool.create("polygon", { mode: type });

    action.on("vertex-add", (e) => {
      this.createPolygonGraphic(e.vertices);
    });

    action.on("vertex-remove", (e) => {
      this.createPolygonGraphic(e.vertices);
    });

    action.on("cursor-update", (e) => {
      this.createPolygonGraphic(e.vertices);
    });

    action.on(
      "draw-complete",
      function (e) {
        let spatialRef = this.spatialReferenceVn2000BDG();
        let geometry = this.createPolygonGraphic(e.vertices);
        this.transformProjectionPolygon(
          e.vertices,
          this.mapView.spatialReference,
          spatialRef,
          (coord) => {
            callback(coord, geometry);
          }
        );
      }.bind(this)
    );
  }

  public checkComplexPolygon(coordinatesVn2000, callback) {
    this.polygonFromVn2000ToWGS84(coordinatesVn2000, (coord) => {
      let isComplex = MapLib.checkComplexPolygon(coord);
      callback(isComplex);
    });
  }

  public drawRectangle(callback) {
    if (!this._drawTool) {
      this._drawTool = new Draw({
        view: this.mapView,
      });
    }

    let action = this._drawTool.create("rectangle", { mode: "click" });

    action.on("vertex-remove", (e) => {
      this.createRectangleGraphic(e.vertices);
    });

    action.on("cursor-update", (e) => {
      this.createRectangleGraphic(e.vertices);
    });

    action.on("draw-complete", (e) => {
      let geometry = this.createRectangleGraphic(e.vertices);
      callback(e.vertices, geometry);
    });
  }

  public drawCircle(callback) {
    if (!this._drawTool) {
      this._drawTool = new Draw({
        view: this.mapView,
      });
    }

    let action = this._drawTool.create("circle", { mode: "click" });

    action.on("vertex-remove", (e) => {
      this.createCircleGraphic(e.vertices);
    });

    action.on("cursor-update", (e) => {
      this.createCircleGraphic(e.vertices);
    });

    action.on("draw-complete", (e) => {
      let geometry = this.createCircleGraphic(e.vertices);
      callback(e.vertices, geometry);
    });
  }

  public drawCircleByCenterAndRadius(geometry, radius: number, callback) {
    if (this._searchByRadiusGraphic) this.clearSearchByRadiusGraphic();

    const simpleMarkerSymbol = MapDefaultConfig.drawGraphic.polygon;

    const circleGeometry = new Circle({
      center: geometry,
      geodesic: true,
      numberOfPoints: 100,
      radius: radius,
      radiusUnit: "meters",
    });

    this._searchByRadiusGraphic = new Graphic({
      geometry: circleGeometry,
      symbol: simpleMarkerSymbol,
    });

    this.mapView.graphics.add(this._searchByRadiusGraphic);

    callback(circleGeometry);
  }

  public clearSearchByRadiusGraphic() {
    this.mapView.graphics.remove(this._searchByRadiusGraphic);
  }

  public createPointGraphic(coordinates): any {
    this.mapView.graphics.remove(this._drawGraphic);
    const point = {
      type: "point",
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this.mapView.spatialReference,
    };

    const symb = MapDefaultConfig.drawGraphic.point;

    this._drawGraphic = new Graphic({
      geometry: point,
      symbol: symb,
    });
    this.mapView.graphics.add(this._drawGraphic);
    return this._drawGraphic.geometry;
  }

  public createPolygonGraphic(event): any {
    this.mapView.graphics.remove(this._drawGraphic);

    var vertices = event;
    const simpleMarkerSymbol = MapDefaultConfig.drawGraphic.polygon;

    this._drawGraphic = new Graphic({
      geometry: new Polygon({
        hasZ: false,
        hasM: false,
        rings: [vertices],
        spatialReference: this.mapView.spatialReference,
      }),
      symbol: simpleMarkerSymbol,
    });

    this.mapView.graphics.add(this._drawGraphic);
    return this._drawGraphic.geometry;
  }

  public createRectangleGraphic(event) {
    this.mapView.graphics.remove(this._drawGraphic);

    const simpleMarkerSymbol = MapDefaultConfig.drawGraphic.polygon;

    var vertices = event;

    if (vertices.length < 2) {
      return;
    }

    var rings = [
      vertices[0],
      [vertices[0][0], vertices[1][1]],
      vertices[1],
      [vertices[1][0], vertices[0][1]],
    ];

    this._drawGraphic = new Graphic({
      geometry: new Polygon({
        hasZ: false,
        hasM: false,
        rings: [rings],
        spatialReference: this.mapView.spatialReference,
      }),
      symbol: simpleMarkerSymbol,
    });

    this.mapView.graphics.add(this._drawGraphic);
    return this._drawGraphic.geometry;
  }

  public createCircleGraphic(event) {
    this.mapView.graphics.remove(this._drawGraphic);
    var vertices = event;
    if (vertices.length < 2) {
      return;
    }

    var center = new Point({
      hasZ: false,
      hasM: false,
      x: vertices[0][0],
      y: vertices[0][1],
      spatialReference: this.mapView.spatialReference,
    });

    var dis = center.distance(
      new Point({
        hasZ: false,
        hasM: false,
        x: vertices[1][0],
        y: vertices[1][1],
        spatialReference: this.mapView.spatialReference,
      })
    );

    const simpleMarkerSymbol = MapDefaultConfig.drawGraphic.polygon;

    this._drawGraphic = new Graphic({
      geometry: new Circle({
        hasZ: false,
        hasM: false,
        center: center,
        radius: dis,
        spatialReference: this.mapView.spatialReference,
      }),
      symbol: simpleMarkerSymbol,
    });

    this.mapView.graphics.add(this._drawGraphic);

    return this._drawGraphic.geometry;
  }

  public addMaskByShape(shape: ShapeModel) {
    let avtUrl;
    let origin = window.location.origin;
    if (this.map.basemap.id === "satellite")
      avtUrl = origin + "/assets/icon-layer/new/mask-sat-icon.png";
    else avtUrl = origin + "/assets/icon-layer/new/mask-icon-1.png";
    let coordinates = shape.coordinates;

    const point = {
      type: "point",
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this.spatialReferenceVn2000BDG(),
    };

    const symb = new PictureMarkerSymbol({
      url: avtUrl,
      height: 28,
      width: 28,
    });

    this.removeMask();
    this._maskGraphic = new Graphic({
      geometry: point,
      symbol: symb,
    });
    this.mapView.graphics.add(this._maskGraphic);
  }

  public removeMask() {
    if (this._maskGraphic) this.mapView.graphics.remove(this._maskGraphic);
  }

  public dragPoint(shape, avtUrl: string, callback) {
    const ICON_FOLDER_ASSETS = "assets/icon-layer";
    if (avtUrl.includes(ICON_FOLDER_ASSETS)) {
      if (window.location.hostname === "localhost") {
        avtUrl = window.location.origin + "/" + ICON_FOLDER_ASSETS + avtUrl.split(ICON_FOLDER_ASSETS)[1];
      }
      // avtUrl = avtUrl.replace("http://113.161.160.168:7444/", "");
      // avtUrl = avtUrl.replace("http://vnptbinhduong.vn:7444/", "");
      // avtUrl = avtUrl.replace("http://ct.binhduong.gov.vn/", "");
    }
    this.removeDragGraphic();
    this.addMaskByShape(shape);
    let coordinates = shape.coordinates;

    const point = {
      type: "point",
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this.spatialReferenceVn2000BDG(),
    };

    // const symb1 = MapDefaultConfig.draggablePointGraphic;
    const symb = new PictureMarkerSymbol({
      url: avtUrl,
      height: 30,
      width: 30,
    });

    this._dragGraphic = new Graphic({
      geometry: point,
      attributes: {
        name: "draggablePoint",
      },
      symbol: symb,
    });

    this.mapView.graphics.add(this._dragGraphic);

    let draggingGraphic;
    let tempGraphic;

    this._dragEvent = this.mapView.on(
      "drag",
      function (evt) {
        if (evt.action === "start") {
          this.mapView.hitTest(evt).then((resp) => {
            if (resp.results[0] && resp.results[0].graphic) {
              if (
                resp.results[0].graphic.geometry &&
                resp.results[0].graphic.attributes
              ) {
                if (
                  resp.results[0].graphic.geometry.type === "point" &&
                  resp.results[0].graphic.attributes.name === "draggablePoint"
                ) {
                  evt.stopPropagation();
                  draggingGraphic = resp.results[0].graphic;
                }
              }
            }
          });
        } else if (evt.action === "update") {
          if (draggingGraphic) {
            evt.stopPropagation();
            if (tempGraphic) {
              this.mapView.graphics.remove(tempGraphic);
            } else {
              this.mapView.graphics.remove(draggingGraphic);
            }
            tempGraphic = draggingGraphic.clone();
            tempGraphic.geometry = this.mapView.toMap(evt);
            this.mapView.graphics.add(tempGraphic);
          }
        } else if (evt.action === "end") {
          if (draggingGraphic) {
            evt.stopPropagation();
            if (tempGraphic) this.mapView.graphics.remove(tempGraphic);
            this._dragGraphic = draggingGraphic.clone();
            this._dragGraphic.geometry = tempGraphic.geometry.clone();

            this.mapView.graphics.add(this._dragGraphic);

            draggingGraphic = null;
            tempGraphic = null;
            let spatialRef = this.spatialReferenceVn2000BDG();
            let lnglatArr = [
              this._dragGraphic.geometry.longitude,
              this._dragGraphic.geometry.latitude,
            ];
            this.transformProjectionPoint(
              lnglatArr,
              SpatialReference.WGS84,
              spatialRef,
              (coord) => {
                callback(coord);
              }
            );
          }
        }
      }.bind(this)
    );
  }

  public removeDragGraphic() {
    this.mapView.graphics.remove(this._dragGraphic);
    this.removeMask();
    if (this._dragEvent) {
      this._dragEvent.remove();
      this._dragEvent = null;
    }
  }
  //#endregion

  //#region Spatial Query and Transform Project
  public transformPointWGS84ToVN2000(coord, callback) {
    let fromProj = SpatialReference.WGS84;
    let toProj = this.spatialReferenceVn2000BDG();
    var point = new Point({
      longitude: coord[0],
      latitude: coord[1],
      spatialReference: fromProj,
    });

    projection.load().then(
      function () {
        let coordinates = projection.project(point, toProj);
        callback([coordinates["x"], coordinates["y"]]);
      }.bind(this)
    );
  }

  public transformProjectionPoint(coord, fromProj, toProj, callback) {
    var point = new Point({
      longitude: coord[0],
      latitude: coord[1],
      spatialReference: fromProj,
    });

    projection.load().then(
      function () {
        let coordinates = projection.project(point, toProj);
        callback([coordinates["x"], coordinates["y"]]);
      }.bind(this)
    );
  }

  public transformProjectionPolygon(coord, fromProj, toProj, callback) {
    let polygon = new Polygon({
      hasZ: false,
      hasM: false,
      rings: coord,
      spatialReference: fromProj,
    });
    let polygonWgs84 = webMercatorUtils.webMercatorToGeographic(
      polygon
    ) as Polygon;
    if (toProj == SpatialReference.WGS84) callback(polygonWgs84.rings[0]);
    else {
      projection.load().then(
        function () {
          let coordinates = projection.project(polygonWgs84, toProj) as Polygon;
          callback(coordinates.rings[0]);
        }.bind(this)
      );
    }
  }

  public polygonFromVn2000ToWGS84(coord, callback) {
    let polygon = new Polygon({
      hasZ: false,
      hasM: false,
      rings: coord,
      spatialReference: this.spatialReferenceVn2000BDG(),
    });
    projection.load().then(
      function () {
        let coordinates = projection.project(
          polygon,
          SpatialReference.WGS84
        ) as Polygon;
        callback(coordinates.rings[0]);
      }.bind(this)
    );
  }

  public spatialQueryGetWardDistrict(geometry, callback) {
    let fl = new FeatureLayer({
      url:
        MapDefaultConfig.arcgisServerSettings.administrativeUrl +
        "/ward/FeatureServer/0",
      outFields: MapDefaultConfig.arcgisServerSettings.fields,
    });
    let query = fl.createQuery();
    query.geometry = geometry; // the point location of the pointer
    query.spatialRelationship = "intersects"; // this is the default
    query.returnGeometry = true;
    query.outFields = ["*"];

    fl.queryFeatures(query).then(
      function (response) {
        if (response.features.length > 0) {
          let returnData = response.features[0].attributes;
          let district;

          for (let dis of District) {
            if (dis.code === returnData.DistrictCode) district = dis;
          }
          let cbResult = {
            district: district,
            ward: {
              name: returnData.Name,
              code: returnData.Code,
            },
          };
          callback(cbResult);
        } else {
          let cbResult = {
            district: {
              name: "",
              code: "",
              type: "",
            },
            ward: {
              name: "",
              code: "",
            },
          };
          callback(cbResult);
        }
      }.bind(this)
    );
  }

  public spatialQueryGetWardDistrictWihtinVietnam(geometry, callback) {
    let fl = new FeatureLayer({
      url:
        MapDefaultConfig.arcgisServerSettings.administrativeUrl +
        "/wardall/FeatureServer/0",
      outFields: MapDefaultConfig.arcgisServerSettings.fields,
    });
    let query = fl.createQuery();
    query.geometry = geometry; // the point location of the pointer
    query.spatialRelationship = "intersects"; // this is the default
    query.returnGeometry = true;
    query.outFields = ["*"];

    fl.queryFeatures(query).then(
      function (response) {
        if (response.features.length > 0) {
          let returnData = response.features[0].attributes;
          let cbResult = {
            district: {
              name: "",
              code: returnData.DistrictCode,
            },
            ward: {
              name: returnData.Name,
              code: returnData.Code,
            },
          };
          callback(cbResult);
        } else {
          let cbResult = {
            district: {
              name: "",
              code: "",
              type: "",
            },
            ward: {
              name: "",
              code: "",
            },
          };
          callback(cbResult);
        }
      }.bind(this)
    );
  }

  public spatialQueryFeaturelayer(
    featureLayer: FeatureLayer,
    geometry,
    objClass: LayerListModel,
    callback
  ) {
    let query = featureLayer.createQuery();
    query.geometry = geometry; // the point location of the pointer
    query.spatialRelationship = "intersects"; // this is the default
    query.returnGeometry = true;
    query.outFields = ["*"];
    if (objClass.subCode) query.where = `Type = '${objClass.subCode}'`;

    featureLayer.queryFeatures(query).then(
      function (response) {
        let returnData = [];
        for (let item of response.features) {
          returnData.push(item.attributes);
        }
        callback(returnData);
        this.showSpatialQueryResults(objClass.shapeType, response);
      }.bind(this)
    );
  }

  public showSpatialQueryResults(type, results) {
    this.clearSpatialQueryResults();
    let symbol;
    if (type == "Point") symbol = MapDefaultConfig.spatialQueryResult.point;
    if (type == "Polygon") symbol = MapDefaultConfig.spatialQueryResult.polygon;

    results.features.map((feature: Graphic) => {
      feature.symbol = symbol;
    });

    this._searchSpatialGraphic = results.features;

    this.mapView.graphics.addMany(this._searchSpatialGraphic);
  }

  public clearSpatialQueryResults() {
    if (this._searchSpatialGraphic.length > 0) {
      for (let item of this._searchSpatialGraphic) {
        this.mapView.graphics.remove(item);
      }
    }
  }

  public showImportExcelData(type: string, importData: any[]) {
    this.clearImportExcelData();
    let symbol;
    if (type == "Point") symbol = MapDefaultConfig.importExcelData.point;
    if (type == "Polygon") symbol = MapDefaultConfig.importExcelData.polygon;
    this._importExcelDataGraphic = [];
    importData.map((e) => {
      if (type == "Point") {
        let coordStrArr = e.ShapeCoords.split(",");
        let coordinates = [
          parseFloat(coordStrArr[0]),
          parseFloat(coordStrArr[1]),
        ];
        const point = {
          type: "point",
          x: coordinates[0],
          y: coordinates[1],
          spatialReference: this.spatialReferenceVn2000BDG(),
        };

        let graphic = new Graphic({
          geometry: point,
          symbol: symbol,
        });
        this._importExcelDataGraphic.push(graphic);
      }
      if (type == "Polygon") {
        let coordStrArr = e.ShapeCoords.split(";");
        let rings = [];
        for (let coordStr of coordStrArr) {
          let _coord = coordStr.split(",");
          let coordinates = [parseFloat(_coord[0]), parseFloat(_coord[1])];
          rings.push(coordinates);
        }
        let graphic = new Graphic({
          geometry: new Polygon({
            hasZ: false,
            hasM: false,
            rings: rings,
            spatialReference: this.spatialReferenceVn2000BDG(),
          }),
          symbol: symbol,
        });
        this._importExcelDataGraphic.push(graphic);
      }
    });

    this.mapView.graphics.addMany(this._importExcelDataGraphic);
  }

  public clearImportExcelData() {
    if (this._importExcelDataGraphic.length > 0) {
      for (let item of this._importExcelDataGraphic) {
        this.mapView.graphics.remove(item);
      }
    }
  }

  public stringToCoord(type: string, strCoord: string): ShapeModel {
    let returnData = [];
    if (type === "Point") {
      let coord = strCoord.split(",");
      returnData = [parseFloat(coord[0]), parseFloat(coord[1])];
    }

    if (type === "Polygon") {
      let coords = strCoord.split(";");
      let pol = [];
      for (let item of coords) {
        let coord = item.split(",");
        pol.push([parseFloat(coord[0]), parseFloat(coord[1])]);
      }
      returnData.push(pol);
    }
    let returnCoord = {
      type: type,
      coordinates: returnData,
    } as ShapeModel;
    return returnCoord;
  }
  //#endregion

  public addPointMarker(shape: ShapeModel, iconUrl?: string) {
    this.removePointMarker();

    let coordinates = shape.coordinates;
    const point = {
      type: "point",
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this.spatialReferenceVn2000BDG(),
    };

    let symb;
    if (iconUrl) {
      symb = new PictureMarkerSymbol({
        url: iconUrl,
        height: 30,
        width: 30,
      });
    } else {
      symb = MapDefaultConfig.drawGraphic.point;
    }

    this._pointMarkerGraphic = new Graphic({
      geometry: point,
      symbol: symb,
    });

    this.mapView.graphics.add(this._pointMarkerGraphic);
  }

  public removePointMarker() {
    if (this._pointMarkerGraphic) {
      this.mapView.graphics.remove(this._pointMarkerGraphic);
    }
  }

  //#region MultiPointMarker
  public showSurveyTrackingJourney(trackingResults: any) {
    this.clearSurveyTrackingJourney();
    let coordinateList = [];
    this.mapView.popup.dockOptions.buttonEnabled = false;

    for (let i = 1; i < trackingResults.length - 1; i++) {
      let item = trackingResults[i];
      let coordinate = item.shape.coordinates;
      coordinateList.push(coordinate);

      let iconSymbol = {
        type: "simple-marker",
        color: [0, 204, 102],
        size: "10px",
        outline: {
          color: [255, 255, 255],
          width: 1,
        },
      };
      const point = {
        type: "point",
        x: coordinate[0],
        y: coordinate[1],
        spatialReference: this.spatialReferenceVn2000BDG(),
      };
      let pointGraphic = new Graphic({
        geometry: point,
        symbol: iconSymbol,
        attributes: item,
        popupTemplate: new PopupTemplate({ // TODO i18ndev
          title: "Thông tin khảo sát",
          content: (data) => {
            let userItem = data.graphic.attributes;
            this.zoomToPolygon(userItem.shape, 14);
            let contentHTML = `
              <div style="font-family: Arial,sans-serif;">
                <p class="mb-1"><b>Tên:</b> ${userItem.surveyor.user.firstName} ${userItem.surveyor.user.lastName}</p>
                <p class="mb-1"><b>Ngày & giờ:</b> ${userItem.time}</p>
                <p class="mb-1"><b>Tốc độ:</b> ${(userItem.speed) ? userItem.speed : "Không xác định"}</p>
                <p class="mb-1"><b>Tọa độ:</b> ${userItem.shape.coordinates}</p>
              </div>
            `;
            return contentHTML;
          },
        }),
      });
      this._multiTypeGraphics.push(pointGraphic);
    }

    let addEndPoint = () => {
      let item = trackingResults[0];
      let coordinate = item.shape.coordinates;
      coordinateList.unshift(coordinate);

      let iconSymbol = {
        type: "simple-marker",
        color: [255, 0, 0],
        size: "18px",
        outline: {
          color: [255, 255, 255],
          width: 1,
        },
      };
      const point = {
        type: "point",
        x: coordinate[0],
        y: coordinate[1],
        spatialReference: this.spatialReferenceVn2000BDG(),
      };
      let pointGraphic = new Graphic({
        geometry: point,
        symbol: iconSymbol,
        attributes: item,
        popupTemplate: new PopupTemplate({ // TODO i18ndev
          title: "Thông tin khảo sát",
          content: (data) => {
            let userItem = data.graphic.attributes;
            this.zoomToPolygon(userItem.shape, 14);
            let contentHTML = `
              <div style="font-family: Arial,sans-serif;">
                <p class="mb-1 text-danger"><b>Điểm kết thúc khảo sát</b></p>
                <p class="mb-1"><b>Tên:</b> ${userItem.surveyor.user.firstName} ${userItem.surveyor.user.lastName}</p>
                <p class="mb-1"><b>Ngày & giờ:</b> ${userItem.time}</p>
                <p class="mb-1"><b>Tốc độ:</b> ${(userItem.speed) ? userItem.speed : "Không xác định"}</p>
                <p class="mb-1"><b>Tọa độ:</b> ${userItem.shape.coordinates}</p>
              </div>
            `;
            return contentHTML;
          },
        }),
      });
      this._multiTypeGraphics.push(pointGraphic);
    }

    let addStartPoint = () => {
      let item = trackingResults[trackingResults.length - 1];
      let coordinate = item.shape.coordinates;
      coordinateList.push(coordinate);

      let iconSymbol = {
        type: "simple-marker",
        color: [26, 117, 255],
        size: "18px",
        outline: {
          color: [255, 255, 255],
          width: 1,
        },
      };
      const point = {
        type: "point",
        x: coordinate[0],
        y: coordinate[1],
        spatialReference: this.spatialReferenceVn2000BDG(),
      };
      let pointGraphic = new Graphic({
        geometry: point,
        symbol: iconSymbol,
        attributes: item,
        popupTemplate: new PopupTemplate({ // TODO i18ndev
          title: "Thông tin khảo sát",
          content: (data) => {
            let userItem = data.graphic.attributes;
            this.zoomToPolygon(userItem.shape, 14);
            let contentHTML = `
              <div style="font-family: Arial,sans-serif;">
                <p class="mb-1 text-primary"><b>Điểm bắt đầu khảo sát</b></p>
                <p class="mb-1"><b>Tên:</b> ${userItem.surveyor.user.firstName} ${userItem.surveyor.user.lastName}</p>
                <p class="mb-1"><b>Ngày & giờ:</b> ${userItem.time}</p>
                <p class="mb-1"><b>Tốc độ:</b> ${(userItem.speed) ? userItem.speed : "Không xác định"}</p>
                <p class="mb-1"><b>Tọa độ:</b> ${userItem.shape.coordinates}</p>
              </div>
            `;
            return contentHTML;
          },
        }),
      });
      this._multiTypeGraphics.push(pointGraphic);
    }

    addEndPoint();
    addStartPoint();

    // add polyline
    this.addPolylineByCoordinates(coordinateList);
    this.mapView.graphics.addMany(this._multiTypeGraphics);
  }

  public addPolylineByCoordinates(coordinateList: any) {
    const polyline = {
      type: "polyline",
      paths: coordinateList,
      spatialReference: this.spatialReferenceVn2000BDG(),
    };
    const lineSymbol = {
      type: "simple-line",
      color: [0, 204, 102],
      width: 3,
    };
    let polylineGraphic = new Graphic({
      geometry: polyline,
      symbol: lineSymbol,
    });
    this._multiTypeGraphics.unshift(polylineGraphic);
  }

  public clearSurveyTrackingJourney() {
    if (this._multiTypeGraphics.length > 0) {
      for (let item of this._multiTypeGraphics) {
        this.mapView.graphics.remove(item);
      }
    }
  }

  public addPointIconUrl(coordinate, iconUrl) {
    let point = {
      type: "point",
      x: coordinate[0],
      y: coordinate[1],
      spatialReference: this.spatialReferenceVn2000BDG(),
    };
    let iconSymbol = new PictureMarkerSymbol({
      url: iconUrl,
      height: 30,
      width: 30,
    });
    let pointGraphic = new Graphic({
      geometry: point,
      symbol: iconSymbol,
    });
    this._multiTypeGraphics.push(pointGraphic);
  }
  //#endregion

  public addPointMarkerWithCallback(
    data: any,
    iconUrl?: string,
    callback?: any
  ) {
    let coordinates = data.shape.value.coordinates;
    const point = {
      type: "point",
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this.spatialReferenceVn2000BDG(),
    };

    let symb;
    if (iconUrl) {
      symb = new PictureMarkerSymbol({
        url: iconUrl,
        height: 30,
        width: 30,
      });
    } else {
      symb = MapDefaultConfig.drawGraphic.point;
    }

    this._pointMarkerGraphic = new Graphic({
      geometry: point,
      symbol: symb,
      attributes: data,
      popupTemplate: new PopupTemplate({
        content: (data) => {
          this.mapView.popup.close();
          if (callback instanceof Function) {
            callback(data.graphic.attributes);
          }
        },
      }),
    });

    this.mapView.graphics.add(this._pointMarkerGraphic);
  }
  //#endregion

  //#region API Services
  public getDataOnMapClick(id: string, layersCode: LayerEditorModel[]) {
    let data = {
      id: id,
      objClasses: layersCode,
    };
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_ONCLICK_GET_DATA);

    return this.http.post(url, data);
  }

  public getFeatureOfLayerById(
    featureId: string,
    layerCode: string,
    layerSubCode: string
  ) {
    let url = this.mainApiUrl
      .concat(LayerConstant.LAYER_DETAIL_DATA)
      .replace("{layer_code}", layerCode)
      .replace("{data_id}", featureId);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }

  public addFeatureToLayer(layerCode: string, layerSubCode: string, data) {
    let url = this.mainApiUrl
      .concat(LayerConstant.LAYER_CREATE_DATA)
      .replace("{layer_code}", layerCode);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    console.log("addFeatureToLayer", url);

    return this.http.post(url, data);
  }

  public updateFeatureToLayer(
    layerCode: string,
    layerSubCode: string,
    featureId: string,
    updateData
  ) {
    let url = this.mainApiUrl
      .concat(LayerConstant.LAYER_UPDATE_DATA)
      .replace("{layer_code}", layerCode)
      .replace("{data_id}", featureId);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.put(url, updateData);
  }

  public deleteFeatureFromLayer(
    layerCode: string,
    layerSubCode: string,
    featureId: string
  ) {
    let url = this.mainApiUrl
      .concat(LayerConstant.LAYER_DELETE_DATA)
      .replace("{layer_code}", layerCode.toLowerCase())
      .replace("{data_id}", featureId);

    if (layerSubCode)
      url = url.replace("{layer_subCode}", layerSubCode.toLowerCase());
    else url = url.replace("/{layer_subCode}", "");

    return this.http.delete(url);
  }

  public importFeatureByExcelToLayer(
    layerCode: string,
    layerSubCode: string,
    file: any
  ) {
    let url = this.mainApiUrl
      .concat(LayerConstant.LAYER_IMPORT_DATA)
      .replace("{layer_code}", layerCode.toLowerCase());

    if (layerSubCode)
      url = url.replace("{layer_subCode}", layerSubCode.toLowerCase());
    else url = url.replace("/{layer_subCode}", "");

    const formData = new FormData();
    formData.append("File", file);

    return this.http.post(url, formData);
  }

  public downloadFeatureFromLayer(
    layerCode: string,
    layerSubCode: string,
    searchKey: string
  ) {
    let url = this.mainApiUrl
      .concat(LayerConstant.LAYER_EXPORT_DATA)
      .replace("{layer_code}", layerCode.toLowerCase())
      .replace("{searchKey}", searchKey);

    if (layerSubCode)
      url = url.replace("{layer_subCode}", layerSubCode.toLowerCase());
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url, { responseType: "blob" });
  }

  public downloadFeatureFromLayerChemistry(
    layerCode: string,
    layerSubCode: string,
    searchKey: string
  ) {
    let url = this.mainApiUrl
      .concat(LayerConstant.LAYER_EXPORT_DATA_CHEMISTRY)
      .replace("{layer_code}", layerCode.toLowerCase())
      .replace("{searchKey}", searchKey);

    if (layerSubCode)
      url = url.replace("{layer_subCode}", layerSubCode.toLowerCase());
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url, { responseType: "blob" });
  }

  public getSearchSpatialData(ids: string[], layerData: LayerEditorModel) {
    let data = {
      ids: ids,
      objClass: layerData,
    };
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_SEARCH_SPATIAL);
    return this.http.post(url, data);
  }

  public exportSearchSpatialDataToExcel(
    ids: string[],
    layerData: LayerEditorModel
  ) {
    let data = {
      ids: ids,
      objClass: layerData,
    };
    const url = this.mainApiUrl.concat(
      LayerConstant.LAYER_SEARCH_SPATIAL_EXPORT_DATA
    );
    return this.http.post(url, data, { responseType: "blob" });
  }

  public getFeatureOfLayerByCode(
    code: string,
    layerCode: string,
    layerSubCode: string
  ) {
    let url = this.mainApiUrl
      .concat(LayerConstant.LAYER_GET_LIST_DATA_BY_CODE)
      .replace("{layer_code}", layerCode)
      .replace("{code}", code);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url);
  }

  public getLinkTableByCode(
    tableCode: string,
    code: string,
    searchKey: string
  ) {
    const url = this.mainApiUrl
      .concat(LayerConstant.LINK_TABLE_GET_LIST_BY_CODE)
      .replace("{table_code}", tableCode)
      .replace("{code}", code)
      .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  public getLinkTableChildByCode(
    tableCode: string,
    code: string,
    childCode: string,
    searchKey: string
  ) {
    const url = this.mainApiUrl
      .concat(LayerConstant.LINK_TABLE_CHILDS_GET_LIST_BY_CODE)
      .replace("{table_code}", tableCode)
      .replace("{code}", code.trim())
      .replace("{childCode}", childCode)
      .replace("{searchKey}", searchKey);

    return this.http.get(url);
  }

  public getEnterpriseDpiByCode(code: string) {
    const url = this.mainApiUrl
      .concat(LayerConstant.ENTERPRISE_DPI_GET_DETAIL_BY_CODE)
      .replace("{code}", code);

    return this.http.get(url);
  }

  public getEnterpriseDpiById(id: string) {
    const url = this.mainApiUrl
      .concat(LayerConstant.ENTERPRISE_DPI_GET_DETAIL_BY_ID)
      .replace("{id}", id);

    return this.http.get(url);
  }
  //#endregion

  //#region Ditagis Basemap
  public loginToGetToken() {
    const url = this.ditagisApiUrl.concat("/auth/login");
    const data = {
      username: MapDefaultConfig.basemapSettings.username,
      password: MapDefaultConfig.basemapSettings.password,
    };
    return this.http.post(url, data);
  }
  //#endregion

  //#region petrol category
  public getPetrolStationTankListPaging(
    eqptId: string,
    pageIndex: number,
    pageSize: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
  ) {
    const url = this.mainApiUrl.concat(Constant.PETROL_STATION_LIST_PAGING)
    let params = new HttpParams()
      .set("pageIndex", pageIndex.toString())
      .set("pageSize", pageSize.toString())
      .set("sortBy", sortBy)
      .set("sortOrder", sortOrder)
      .set("searchKey", searchKey)
      .set("eqptId", eqptId)
    return this.http.get(url, { params });
  }

  public createPetrolStationTank(data: any) {
    const url = this.mainApiUrl.concat(Constant.PETROL_STATION_CREATE);
    return this.http.post(url, data);
  }

  public getDetailPetrolStationTank(id: string) {
    const url = this.mainApiUrl.concat(Constant.PETROL_STATION_DETAIL).replace("{id}", id);
    return this.http.get(url);
  }

  public updatePetrolStationTank(id: string, data: any) {
    const url = this.mainApiUrl.concat(Constant.PETROL_STATION_UPDATE).replace("{id}", id)
    return this.http.put(url, data);
  }

  public deletePetrolStationTank(id: string) {
    const url = this.mainApiUrl.concat(Constant.PETROL_STATION_DELETE).replace("{id}", id)
    return this.http.delete(url);
  }
  //#endregion
}
