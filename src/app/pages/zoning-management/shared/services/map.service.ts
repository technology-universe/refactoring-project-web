import { ElementRef, Injectable } from '@angular/core';
import { CacheAll } from '@core/lib/cache';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { ShapeModel } from '@shared/models/global.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { MapDefaultConfig } from '../../../../core/map/map-config.constant';
import { LayerEditorModel } from "@shared/models/layerlist.model";
import config from '@arcgis/core/config.js';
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
  _sketchViewModel?: SketchViewModel;
  _graphicLayerSketchView?: GraphicsLayer;
  _shapeUpdate?: ShapeModel;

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
      //console.log(evt.mapPoint.latitude)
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
            if (_graphic.attributes) _graphic.attributes.Id = _graphic.attributes.Id.replace("{", "").replace("}", "").toLowerCase();
            callback(_graphic)

            
            if (this._sketchViewModel) {
              response.results.forEach(result => {
                if (result.graphic.geometry === this._sketchViewModel.layer.graphics.items[0].geometry) {
                  let graphicUpdate: any;
                  for (let graphic of this.map.layers.items) {
                    if (graphic.type === "graphics") {
                      graphicUpdate = graphic.graphics.items[0];
                    }
                  }
                  this._sketchViewModel.layer.add(graphicUpdate);
                  this._sketchViewModel.update([graphicUpdate], { tool: "reshape" });
                }
              });
            }
            // get shape modal when click
            this._shapeUpdate = new ShapeModel();
            this._shapeUpdate.type = geometry.type;
            if (this._shapeUpdate.type === 'polygon') {
              this._shapeUpdate.coordinates = geometry.rings[0]
            }


          } else {
            callback(null);
          }
        }.bind(this));
    }.bind(this));
  }

  public highlightFeature(geometry, attributes) {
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
      attributes: attributes
    });
    this.mapView.graphics.add(this.highlightLayer);
  }

  public removeHighlightFeature() {
    if (this.highlightLayer) this.mapView.graphics.remove(this.highlightLayer);
  }

  public initBasemapImage() {
    let basemapImage = new MapImageLayer({
      url: MapDefaultConfig.arcgisServerSettings.administrativeUrl + "/district/MapServer"
    });
    this.map.add(basemapImage);
    return basemapImage;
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

  public removeDrawObj() {
    this.mapView.graphics.remove(this._drawGraphic);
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

      let latlngArr = webMercatorUtils.xyToLngLat(evt.vertices[0][0], evt.vertices[0][1]);

      this.transformProjectionPoint(latlngArr, SpatialReference.WGS84, spatialRef, (e) => {
        callback(e)
      })
    }.bind(this));
  }

  public drawPolygon(callback) {
    if (!this._drawTool) {
      this._drawTool = new Draw({
        view: this.mapView
      });
    }

    let action = this._drawTool.create("polygon", { mode: "click" });

    action.on("vertex-add", (e) => {
      this.createPolygonGraphic(e.vertices)
    });

    //Vertex removal event
    action.on("vertex-remove", (e) => {
      this.createPolygonGraphic(e.vertices)
    });

    action.on('cursor-update', (e) => {
      this.createPolygonGraphic(e.vertices);
    });

    action.on("draw-complete", function (e) {
      let spatialRef = this.spatialReferenceVn2000BDG();
      this.transformProjectionPolygon(e.vertices, this.mapView.spatialReference, spatialRef, (e) => {
        callback(e)
      })
    }.bind(this));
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
      size: '16px',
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

  addSketchToMap() { // shape: ShapeModel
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

/*     this._sketchViewModel.on("update", (event) => {
      // on complete
      if (event.state === "complete") {
        console.log({after: this._graphicLayerSketchView});
      }

    }); */

  }

  getShapeUpdate () {
    return this._shapeUpdate;
  }


  //#endregion

  //#endregion

  //#region API Services
  public getDataOnMapClick(id: string, layersCode: LayerEditorModel[]) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let data = {
      id: id,
      objClasses: layersCode
    }
    const url = this.mainApiUrl.concat(LayerConstant.LAYER_ONCLICK_GET_DATA);
    return this.http.post(url, data, { headers: headers });
  }

  public getDataOnMapClick_Zoning(id: string, layersCode: LayerEditorModel[]) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let data = {
      id: id,
      objClasses: layersCode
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
  //#endregion
}
