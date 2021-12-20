import { ElementRef, Injectable } from '@angular/core';
import { CacheAll } from '@core/lib/cache';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { ShapeModel } from '@shared/models/global.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { MapDefaultConfig } from '../../../../core/map/map-config.constant';
import { LayerEditorModel } from "@shared/models/layerlist.model";
import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';
import Draw from '@arcgis/core/views/draw/Draw';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import BasemapToggle from '@arcgis/core/widgets/BasemapToggle';
import Zoom from '@arcgis/core/widgets/Zoom';
import ScaleBar from '@arcgis/core/widgets/ScaleBar';
import Graphic from '@arcgis/core/Graphic';
import PopupTemplate from '@arcgis/core/PopupTemplate';
import { SpatialReference, Point, Polygon } from "@arcgis/core/geometry";
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils";
import { TranslateService } from '@ngx-translate/core';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import Locate from '@arcgis/core/widgets/Locate';
import * as projection from '@arcgis/core/geometry/projection';
import SketchViewModel from "@arcgis/core/widgets/Sketch/SketchViewModel";
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import { District } from '@core/map/constants/district.const';
import Circle from "@arcgis/core/geometry/Circle";
// import Extent from "@arcgis/core/geometry/Extent";
import { DistrictWardModel } from '@app/pages/zoning-management/shared/models/district-ward.model';

@Injectable({
  providedIn: 'root'
})
export class MapService {
  token: string = "";
  mainApiUrl = environment.MAIN_API_URL;

  map?: Map;
  mapView?: MapView;
  mapOptions?: any = {};
  _locate?: Locate;
  _drawTool?: Draw;
  _drawGraphic?: Graphic;
  highlightLayer?: Graphic;
  listHighlightLayer: Graphic[] = [];
  _sketchViewModel?: SketchViewModel;
  _graphicLayerSketchView?: GraphicsLayer;
  _searchSpatialGraphic?: Graphic[] = [];
  _searchByRadiusGraphic?: Graphic;
  _dragGraphic?: Graphic;
  _dragEvent: any;
  districtWard: DistrictWardModel;

  wkt: string =
    `PROJCS["BINHDUONG_VN2000",
            GEOGCS["GCS_VN_2000",
            DATUM["D_Vietnam_2000",SPHEROID["WGS_1984",6378137.0,298.257223563]],
            PRIMEM["Greenwich",0.0],
            UNIT["Degree",0.0174532925199433]],
            PROJECTION["Transverse_Mercator"],
            PARAMETER["False_Easting",500000.0],
            PARAMETER["False_Northing",0.0],
            PARAMETER["Central_Meridian",105.75],
            PARAMETER["Scale_Factor",0.9999],
            PARAMETER["Latitude_Of_Origin",0.0],
            UNIT["Meter",1.0]
          ]`;

  constructor(public translate: TranslateService, private http: HttpClient) {
    this.token = CacheAll.getCookie("token");
  }
  //#region Arcgis Javascript API Services
  //#region Initmap and Widgets
  public initDefaultMap(mapElementRef?: ElementRef, options?: any): void {
    // IMPORTANT: the directory path may be different between your product app and your dev app
    // config.assetsPath = "assets/";
    //config.assetsPath = MapDefaultConfig.assetsPath.dev;

    this.map = new Map({
      basemap: MapDefaultConfig.defaultMapSettings.basemapId,
    });

    if (options) {
      this.mapOptions.showZoom = typeof options.showZoom === "boolean" ? options.showZoom : true;
      this.mapOptions.showBasemapToggle = typeof options.showBasemapToggle === "boolean" ? options.showBasemapToggle : true;
      this.mapOptions.showScalebar = typeof options.showScalebar === "boolean" ? options.showScalebar : true;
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
        fillOpacity: 0.4
      },
      ui: {
        components: ['attribution'],
      }
    });

    this.mapView.constraints = {
      minZoom: 10,
      maxZoom: 19
    };
    ////11111
    // let ext = new Extent({
    //   xmin: 11803344.725071557,
    //   ymin: 1191316.9441585736,
    //   xmax: 11922586.48919648,
    //   ymax: 1306583.9828126635,
    //   spatialReference: new SpatialReference({ wkt: this.wkt })
    // });
    // this.mapView.extent = ext;
    // console.log({extent: this.mapView.extent})
  }

  public addAllMapWidgets(): void {
    const basemapToggle = new BasemapToggle({
      view: this.mapView,
      nextBasemap: MapDefaultConfig.defaultMapSettings.widgets.basemapToggle.nextBasemap,
    });

    const zoom = new Zoom({
      view: this.mapView,
    });

    const scaleBar = new ScaleBar({
      view: this.mapView,
      unit: "dual",
      style: "ruler"
    });

    if (this.mapOptions.showBasemapToggle) this.mapView?.ui.add(basemapToggle, MapDefaultConfig.defaultMapSettings.widgets.basemapToggle.position);
    if (this.mapOptions.showZoom) this.mapView?.ui.add(zoom, MapDefaultConfig.defaultMapSettings.widgets.zoom.position);
    if (this.mapOptions.showScalebar) this.mapView?.ui.add(scaleBar, MapDefaultConfig.defaultMapSettings.widgets.scaleBar.position);
  }

  public async zoomToLayerExtent(layer: FeatureLayer): Promise<void> {
    this.mapView?.goTo(await layer.queryExtent());
  }

  public spatialReferenceVn2000BDG() {
    return new SpatialReference({ wkt: this.wkt });
  }

  public backToHome() {
    this.mapView.goTo({
      center: [MapDefaultConfig.defaultMapSettings.centerLon, MapDefaultConfig.defaultMapSettings.centerLat],
      zoom: MapDefaultConfig.defaultMapSettings.zoomLevel
    })
  }

  public locate(callback) {
    this._locate = new Locate({
      viewModel: { // autocasts as new LocateViewModel()
        view: this.mapView
      }
    });
    this._locate.locate();
    this._locate.on("locate", (e) => {
      callback(e)
    })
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
          <td class="popup-content-title"><b>${this.translate.instant("data-management-" + key)}</b>:</td>`;

        if (!value) {
          content +=
            `<td class="popup-content-title"><i>${this.translate.instant('global_no-infor')}</i></td>
            </tr>`
        } else if (typeof value == "string" || typeof value == "number") {
          content +=
            `<td class="popup-content-title">${value + ""}</td>
            </tr>`
        } else {
          content +=
            `<td class="popup-content-title">${value.name}</td>
            </tr>`
        }
      }
    }
    content += `</tbody>
      </table>`;

    const popupTemplate = new PopupTemplate({
      title: "Thông tin lớp" + layername,
      outFields: ["*"],
      content: content
    });

    return popupTemplate;
  }
  //#endregion

  //#region Map Event
  public onClick(callback) {
    let view = this.mapView;
    view.on("click", function (evt) {
      var screenPoint = evt.screenPoint;
      view.hitTest(screenPoint)
        .then(function (response) {
          if (response.results.length) {
            //highlight feature
            var firstLayer = response.results[0];
            var geometry = firstLayer.graphic.geometry;
            var attributes = firstLayer.graphic.attributes;
            this.highlightFeature(geometry, attributes);

            //callback result
            var _graphic = response.results[0].graphic;
            //if (_graphic.attributes) _graphic.attributes.Id = _graphic.attributes.Id.replace("{", "").replace("}", "").toLowerCase();
            callback(_graphic);
          }
        }.bind(this));
    }.bind(this));
  }

  public highlightFeature(geometry, attributes) {
    let symbol;

    if (!geometry) {
      return;
    }

    if (geometry.type === "polygon") {
      symbol = MapDefaultConfig.highlightFeature.polygon;
    } else if (geometry.type === "point") {
      symbol = MapDefaultConfig.highlightFeature.point;
    }
    if (this.highlightLayer) this.mapView.graphics.remove(this.highlightLayer);
    this.highlightLayer = new Graphic({
      geometry: geometry,
      symbol: symbol,
      attributes: attributes
    });
    this.mapView.graphics.add(this.highlightLayer);
    this.listHighlightLayer.push(this.highlightLayer);
  }

  public removeHighlightFeature() {
    if (this.highlightLayer) this.mapView.graphics.remove(this.highlightLayer);
  }

  public removeAllHighlightFeature() {
    for (let highlight of this.listHighlightLayer) {
      this.mapView.graphics.remove(highlight);
    }
  }

  public initBasemapImage() {
    let basemapImage = new MapImageLayer({
      url: MapDefaultConfig.arcgisServerSettings.administrativeUrl + "/district/MapServer"
    });
    this.map.add(basemapImage);
    return basemapImage;
  }

  public initDistrictBasemapImage() {
    let basemapImage = new MapImageLayer({
      url: MapDefaultConfig.arcgisServerSettings.administrativeUrl + "/district/MapServer"
    });
    this.map.add(basemapImage);
    return basemapImage;
  }

  public initWardBasemapImage() {
    let basemapImage = new MapImageLayer({
      url: MapDefaultConfig.arcgisServerSettings.administrativeUrl + "/ward/MapServer"
    });
    this.map.add(basemapImage);
    return basemapImage;
  }

  public initWardFeatureLayer() {
    var featureLayer = new FeatureLayer({
      url: MapDefaultConfig.arcgisServerSettings.administrativeUrl + "/ward/FeatureServer/0",
      outFields: MapDefaultConfig.arcgisServerSettings.fields,
    });
    return featureLayer;
  }

  public initFeatureLayer(url, expression?) {
    var featureLayer = new FeatureLayer({
      url: url,
      outFields: MapDefaultConfig.arcgisServerSettings.fields
    });
    if (expression) {
      featureLayer.definitionExpression = expression;
    }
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
      spatialReference: this.spatialReferenceVn2000BDG()
    });

    var options = MapDefaultConfig.animationOptions;

    projection.load().then(function () {
      let coord = projection.project(point, SpatialReference.WGS84)
      this.mapView.goTo({
        center: [coord['x'], coord['y']],
        zoom: zoom
      }, options)
    }.bind(this))
  }

  public promiseZoomToPoint(shape: ShapeModel, zoom: number, callback) {
    var point = new Point({
      latitude: shape.coordinates[1],
      longitude: shape.coordinates[0],
      spatialReference: this.spatialReferenceVn2000BDG()
    });

    var options = MapDefaultConfig.animationOptions;

    projection.load().then(function () {
      let coord = projection.project(point, SpatialReference.WGS84)
      this.mapView.goTo({
        center: [coord['x'], coord['y']],
        zoom: zoom
      }, options).then(function (e) {
        callback(e)
      })
    }.bind(this))
  }

  public zoomToPolygon(shape: ShapeModel, zoom: number) {
    var polygon = new Polygon({
      rings: shape.coordinates,
      spatialReference: this.spatialReferenceVn2000BDG()
    });

    var options = MapDefaultConfig.animationOptions;

    projection.load().then(function () {
      let coord = projection.project(polygon.centroid, SpatialReference.WGS84);
      this.mapView.goTo({
        center: [coord['x'], coord['y']],
        zoom: zoom
      }, options)
    }.bind(this))
  }

  public resetDraw() {
    this.mapView.graphics.remove(this._drawGraphic);
    if (this._drawTool) this._drawTool.reset();
  }

  public clearDraw() {
    this.mapView.graphics.remove(this._drawGraphic);
  }

  public removeDrawObj() {
    this.mapView.graphics.remove(this._drawGraphic);
  }

  public getGeometryFromCoordinates(coord: number[]) {
    const point = {
      type: 'point',
      x: coord[0],
      y: coord[1],
      spatialReference: this.spatialReferenceVn2000BDG()
    };
    let graphic = new Graphic({
      geometry: point,
    });
    return graphic.geometry;
  }

  public drawPoint(callback) {
    if (!this._drawTool) {
      this._drawTool = new Draw({
        view: this.mapView
      });
    }

    let action = this._drawTool.create("point", { mode: "click" });

    action.on('cursor-update', (evt) => {
      this.createPointGraphic(evt.coordinates);
    });

    action.on("draw-complete", function (evt) {
      let spatialRef = this.spatialReferenceVn2000BDG();

      let lnglatArr = webMercatorUtils.xyToLngLat(evt.vertices[0][0], evt.vertices[0][1]);

      let geometry = this.createPointGraphic(evt.coordinates);

      this.transformProjectionPoint(lnglatArr, SpatialReference.WGS84, spatialRef, (coord) => {
        callback(coord, geometry)
      })
    }.bind(this));
  }

  public drawPolygon(type, callback) {
    if (!this._drawTool) {
      this._drawTool = new Draw({
        view: this.mapView
      });
    }

    let action = this._drawTool.create("polygon", { mode: type });

    action.on("vertex-add", (e) => {
      this.createPolygonGraphic(e.vertices)
    });

    action.on("vertex-remove", (e) => {
      this.createPolygonGraphic(e.vertices)
    });

    action.on('cursor-update', (e) => {
      this.createPolygonGraphic(e.vertices);
    });

    action.on("draw-complete", function (e) {
      let spatialRef = this.spatialReferenceVn2000BDG();
      let geometry = this.createPolygonGraphic(e.vertices);
      this.transformProjectionPolygon(e.vertices, this.mapView.spatialReference, spatialRef, (coord) => {
        callback(coord, geometry);
      })
    }.bind(this));
  }

  public drawRectangle(callback) {
    if (!this._drawTool) {
      this._drawTool = new Draw({
        view: this.mapView
      });
    }

    let action = this._drawTool.create("rectangle", { mode: "click" });

    action.on("vertex-remove", (e) => {
      this.createRectangleGraphic(e.vertices)
    });

    action.on("cursor-update", (e) => {
      this.createRectangleGraphic(e.vertices)
    });

    action.on("draw-complete", (e) => {
      let geometry = this.createRectangleGraphic(e.vertices);
      callback(e.vertices, geometry);
    });
  }

  public drawCircle(callback) {
    if (!this._drawTool) {
      this._drawTool = new Draw({
        view: this.mapView
      });
    }

    let action = this._drawTool.create("circle", { mode: "click" });

    action.on("vertex-remove", (e) => {
      this.createCircleGraphic(e.vertices)
    });

    action.on("cursor-update", (e) => {
      this.createCircleGraphic(e.vertices)
    });

    action.on("draw-complete", (e) => {
      let geometry = this.createCircleGraphic(e.vertices);
      callback(e.vertices, geometry);
    });
  }

  createPointGraphic(coordinates): any {
    this.mapView.graphics.remove(this._drawGraphic);
    const point = {
      type: 'point',
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this.mapView.spatialReference
    };

    const symb = {
      type: "simple-marker",
      style: 'circle',
      color: 'red',
      size: '12px',
    }

    this._drawGraphic = new Graphic({
      geometry: point,
      symbol: symb
    });
    this.mapView.graphics.add(this._drawGraphic);
    return this._drawGraphic.geometry
  }

  createPolygonGraphic(event): any {
    this.mapView.graphics.remove(this._drawGraphic);

    var vertices = event;
    const simpleMarkerSymbol = {
      type: "simple-fill",
      size: "3px",
      color: [196, 229, 255, 0.30],
      outline: {
        color: [0, 143, 255],
        width: 1
      }
    }
    this._drawGraphic = new Graphic({
      geometry: new Polygon({
        hasZ: false,
        hasM: false,
        rings: [vertices],
        spatialReference: this.mapView.spatialReference
      }),
      symbol: simpleMarkerSymbol
    });

    this.mapView.graphics.add(this._drawGraphic);
    return this._drawGraphic.geometry
  }

  public createRectangleGraphic(event) {
    this.mapView.graphics.remove(this._drawGraphic);

    const simpleMarkerSymbol = MapDefaultConfig.drawGraphic.polygon;

    var vertices = event;

    if (vertices.length < 2) {
      return
    }

    var rings = [vertices[0], [vertices[0][0], vertices[1][1]], vertices[1], [vertices[1][0], vertices[0][1]]];

    this._drawGraphic = new Graphic({
      geometry: new Polygon({
        hasZ: false,
        hasM: false,
        rings: [rings],
        spatialReference: this.mapView.spatialReference
      }),
      symbol: simpleMarkerSymbol
    });

    this.mapView.graphics.add(this._drawGraphic);
    return this._drawGraphic.geometry;
  }

  public createCircleGraphic(event) {
    this.mapView.graphics.remove(this._drawGraphic);
    var vertices = event;
    if (vertices.length < 2) {
      return
    }

    var center = new Point({
      hasZ: false,
      hasM: false,
      x: vertices[0][0],
      y: vertices[0][1],
      spatialReference: this.mapView.spatialReference
    });

    var dis = center.distance(new Point({
      hasZ: false,
      hasM: false,
      x: vertices[1][0],
      y: vertices[1][1],
      spatialReference: this.mapView.spatialReference
    }));

    const simpleMarkerSymbol = MapDefaultConfig.drawGraphic.polygon;

    this._drawGraphic = new Graphic({
      geometry: new Circle({
        hasZ: false,
        hasM: false,
        center: center,
        radius: dis,
        spatialReference: this.mapView.spatialReference
      }),
      symbol: simpleMarkerSymbol
    });

    this.mapView.graphics.add(this._drawGraphic);

    return this._drawGraphic.geometry;
  }

  public dragPoint(shape, callback) {
    this.removeDragGraphic();
    let coordinates = shape.coordinates;
    const point = {
      type: 'point',
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this.spatialReferenceVn2000BDG()
    };

    const symb = MapDefaultConfig.draggablePointGraphic;

    this._dragGraphic = new Graphic({
      geometry: point,
      attributes: {
        name: "draggablePoint"
      },
      symbol: symb
    });

    this.mapView.graphics.add(this._dragGraphic);

    let draggingGraphic;
    let tempGraphic;

    this._dragEvent = this.mapView.on("drag", function (evt) {
      if (evt.action === 'start') {
        this.mapView.hitTest(evt).then(resp => {
          if (resp.results[0].graphic) {
            if (resp.results[0].graphic.geometry && resp.results[0].graphic.attributes) {
              if (resp.results[0].graphic.geometry.type === 'point' && resp.results[0].graphic.attributes.name === "draggablePoint") {
                evt.stopPropagation();
                draggingGraphic = resp.results[0].graphic;
              }
            }
          }
        });
      } else if (evt.action === 'update') {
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

      } else if (evt.action === 'end') {
        if (draggingGraphic) {
          evt.stopPropagation();
          if (tempGraphic) this.mapView.graphics.remove(tempGraphic);
          this._dragGraphic = draggingGraphic.clone();
          this._dragGraphic.geometry = tempGraphic.geometry.clone();

          this.mapView.graphics.add(this._dragGraphic);

          draggingGraphic = null;
          tempGraphic = null;
          let spatialRef = this.spatialReferenceVn2000BDG();
          let lnglatArr = [this._dragGraphic.geometry.longitude, this._dragGraphic.geometry.latitude];
          this.transformProjectionPoint(lnglatArr, SpatialReference.WGS84, spatialRef, (coord) => {
            callback(coord);
          })
        }
      }
    }.bind(this));

  }

  public removeDragGraphic() {
    this.mapView.graphics.remove(this._dragGraphic);
    if (this._dragEvent) {
      this._dragEvent.remove();
      this._dragEvent = null;
    }
  }

  transformProjectionPoint(coord, fromProj, toProj, callback) {
    var point = new Point({
      longitude: coord[0],
      latitude: coord[1],
      spatialReference: fromProj
    });

    projection.load().then(function () {
      let coordinates = projection.project(point, toProj);
      callback([coordinates['x'], coordinates['y']]);
    }.bind(this))
  }

  transformProjectionPolygon(coord, fromProj, toProj, callback) {
    let polygon = new Polygon({
      hasZ: false,
      hasM: false,
      rings: coord,
      spatialReference: fromProj
    });
    let polygonWgs84 = webMercatorUtils.webMercatorToGeographic(polygon) as Polygon;

    projection.load().then(function () {
      let coordinates = projection.project(polygonWgs84, toProj) as Polygon;
      callback(coordinates.rings[0]);
    }.bind(this))
  }

  createSymbolSketch(color, style, width, outlineColor) {
    return {
      type: "simple-fill",
      style: style,
      color: color,
      outline: {
        color: outlineColor,
        width: width
      }
    };
  }

  addSketchToMap() {
    this._graphicLayerSketchView = new GraphicsLayer();
    // this._graphicLayerSketchView.addMany([this.highlightLayer]);
    // console.log({ shape_addSketchToMap: shape })
    // if (shape.type === 'Polygon') {

    // }
    this.map.add(this._graphicLayerSketchView);
    this._sketchViewModel = new SketchViewModel({
      view: this.mapView,
      layer: this._graphicLayerSketchView,
      updateOnGraphicClick: false,
      defaultUpdateOptions: {
        toggleToolOnClick: false
      }
    });
    this._sketchViewModel.layer.add(this.highlightLayer);
    //this.removeHighlightFeature();
    if (this._sketchViewModel) {
      this._sketchViewModel.update([this.highlightLayer], { tool: "reshape" });
    }
    /* this._sketchViewModel.on("update", (event) => {
      // on complete
      if (event.state === "complete") {
        console.log({after: this._graphicLayerSketchView});
      }

    }); */
  }

  removeSketchToMap() {
    if (this.highlightLayer) {
      this._sketchViewModel.layer.remove(this.highlightLayer);
    }

  }

  //#endregion

  //#endregion

  //#region Spatial Query and Transform Project
  public spatialQueryGetWardDistrict(geometry, callback) {
    let fl = new FeatureLayer({
      url: MapDefaultConfig.arcgisServerSettings.administrativeUrl + "/ward/FeatureServer/0",
      outFields: MapDefaultConfig.arcgisServerSettings.fields,
    });
    let query = fl.createQuery();
    query.geometry = geometry;  // the point location of the pointer
    query.spatialRelationship = "intersects";  // this is the default
    query.returnGeometry = true;
    query.outFields = ["*"];

    fl.queryFeatures(query).then(function (response) {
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
            code: returnData.Code
          }
        }
        callback(cbResult)
      } else {
        let cbResult = {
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
        callback(cbResult)
      }
    }.bind(this));
  }

  public spatialQueryFeaturelayer(featureLayer: FeatureLayer, geometry, layerType: string, callback) {
    let query = featureLayer.createQuery();
    query.geometry = geometry;  // the point location of the pointer
    query.spatialRelationship = "intersects";  // this is the default
    query.returnGeometry = true;
    query.outFields = ["*"];

    featureLayer.queryFeatures(query).then(function (response) {
      let returnData = []
      for (let item of response.features) {
        returnData.push(item.attributes)
      }
      callback(returnData)
      this.showSpatialQueryResults(layerType, response);
    }.bind(this));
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
  //#endregion

  //#region API Services
  public getDataOnMapClick(objectId: number, layersCode: LayerEditorModel[]) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let data = {
      objectId: objectId,
      objClasses: layersCode
    }
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_ONCLICK_GET_DATA_ZONING);
    return this.http.post(url, data, { headers: headers });
  }

  public getDataOnMapClick_byCode(objectId: number, layerCode: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let data = {
      objectId: objectId,
      layerCode: layerCode
    }
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_ONCLICK_GET_DATA_ZONING);
    return this.http.post(url, data, { headers: headers });
  }

  public addFeatureToLayer(layerCode: string, layerSubCode: string, data) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_CREATE_DATA).replace("{layer_code}", layerCode.toLowerCase());

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode.toLowerCase());
    else url = url.replace("/{layer_subCode}", "");

    return this.http.post(url, data, { headers: headers });
  }

  public deleteFeatureFromLayer(layerCode: string, layerSubCode: string, featureId: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_DELETE_DATA)
      .replace("{layer_code}", layerCode.toLowerCase())
      .replace("{data_id}", featureId);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode.toLowerCase());
    else url = url.replace("/{layer_subCode}", "");

    return this.http.delete(url, { headers: headers });
  }

  public updateFeatureToLayer(layerCode: string, layerSubCode: string, featureId: string, updateData) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_UPDATE_DATA).replace("{layer_code}", layerCode).replace("{data_id}", featureId);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");
    return this.http.put(url, updateData, { headers: headers });
  }

  public getFeatureOfLayerById(featureId: string, layerCode: string, layerSubCode: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    let url = this.mainApiUrl.concat(LayerConstant.LAYER_DETAIL_DATA)
      .replace("{layer_code}", layerCode)
      .replace("{data_id}", featureId);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url, { headers: headers });
  }

  public importFeatureByExcelToLayer(layerCode: string, layerSubCode: string, file: any) {
    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.token,
      'Accept': 'application/json'
    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_IMPORT_DATA)
      .replace("{layer_code}", layerCode.toLowerCase());

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode.toLowerCase());
    else url = url.replace("/{layer_subCode}", "");

    const formData = new FormData();
    formData.append('File', file);

    return this.http.post(url, formData, { headers: headers });
  }

  public downloadFeatureFromLayer(layerCode: string, layerSubCode: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token,

    });

    let url = this.mainApiUrl.concat(LayerConstant.LAYER_EXPORT_DATA)
      .replace("{layer_code}", layerCode.toLowerCase())
      .replace("{searchKey}", searchKey);

    if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode.toLowerCase());
    else url = url.replace("/{layer_subCode}", "");

    return this.http.get(url, { headers: headers, responseType: 'blob' });
  }

  public getSearchSpatialData(ids: string[], layerData: LayerEditorModel) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let data = {
      ids: ids,
      objClass: layerData
    }
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_SEARCH_SPATIAL_ZONING);
    return this.http.post(url, data, { headers: headers });
  }

  public exportSearchSpatialDataToExcel(ids: string[], layerData: LayerEditorModel) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let data = {
      ids: ids,
      objClass: layerData
    }
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_SEARCH_SPATIAL_EXPORT_DATA_ZONING);
    return this.http.post(url, data, { headers: headers, responseType: 'blob' });
  }

  public getResultPlanning(planningCode: number, layersCode: LayerEditorModel[]) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let data = {
      planningCode: planningCode,
      objClasses: layersCode
    }
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_SEARCH_SPATIAL_ZONING_GET_RESULT);
    return this.http.post(url, data, { headers: headers });
  }

  public getResultCurrentData(planningCode: number, layersCode: LayerEditorModel[]) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let data = {
      planningCode: planningCode,
      objClasses: layersCode
    }
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_SEARCH_SPATIAL_ZONING_GET_CURRENT_DATA);
    return this.http.post(url, data, { headers: headers });
  }

  //#endregion

  public drawCircleByCenterAndRadius(geometry, radius: number, callback) {
    if (this._searchByRadiusGraphic) this.clearSearchByRadiusGraphic();

    const simpleMarkerSymbol = MapDefaultConfig.drawGraphic.polygon;

    const circleGeometry = new Circle({
      center: geometry,
      geodesic: true,
      numberOfPoints: 100,
      radius: radius,
      radiusUnit: "meters"
    });

    this._searchByRadiusGraphic = new Graphic({
      geometry: circleGeometry,
      symbol: simpleMarkerSymbol
    })

    this.mapView.graphics.add(this._searchByRadiusGraphic);

    callback(circleGeometry);
  }

  public clearSearchByRadiusGraphic() {
    this.mapView.graphics.remove(this._searchByRadiusGraphic);
  }



}
