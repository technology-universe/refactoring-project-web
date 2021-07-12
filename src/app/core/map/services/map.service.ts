import { ElementRef, Injectable } from '@angular/core';
import { CacheAll } from '@core/lib/cache';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { ShapeModel } from '@shared/models/global.model';
import { LayerConstant } from '@core/constant/api-main/Layer_Constant';
import { MapDefaultConfig } from '../map-config.constant';
import { LayerEditorModel } from "@shared/models/layerlist.model";
import config from '@arcgis/core/config.js';
import { District } from '../constants/district.const';
import Map from '@arcgis/core/Map';
import Basemap from '@arcgis/core/Basemap';
import MapView from '@arcgis/core/views/MapView';
import Draw from '@arcgis/core/views/draw/Draw';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import BasemapToggle from '@arcgis/core/widgets/BasemapToggle';
import Zoom from '@arcgis/core/widgets/Zoom';
import ScaleBar from '@arcgis/core/widgets/ScaleBar';
import Graphic from '@arcgis/core/Graphic';
import PopupTemplate from '@arcgis/core/PopupTemplate';
import { SpatialReference, Point, Polygon } from "@arcgis/core/geometry";
import Circle from "@arcgis/core/geometry/Circle";
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils";
import { TranslateService } from '@ngx-translate/core';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import WebTileLayer from '@arcgis/core/layers/WebTileLayer';
import Locate from '@arcgis/core/widgets/Locate';
import Query from '@arcgis/core/tasks/support/Query';
import QueryTask from '@arcgis/core/tasks/QueryTask';
import * as projection from '@arcgis/core/geometry/projection';

@Injectable({
  providedIn: 'root'
})
export class MapService {
  token: string = "";
  mainApiUrl = environment.MAIN_API_URL_LOCAL;

  map?: Map;
  mapView?: MapView;
  mapOptions?: any = {};
  _locate?: Locate;
  _drawTool?: Draw;
  _drawGraphic?: Graphic;
  _searchSpatialGraphic?: Graphic[] = [];
  allImageLayers: MapImageLayer;
  highlightLayer?: Graphic;
  resultOfClickData: any;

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
      // config.assetsPath = MapDefaultConfig.assetsPath.dev;

      // let basemap = this.initBasemapByUrl(MapDefaultConfig.basemapConfig.url, MapDefaultConfig.basemapConfig.iconUrl, MapDefaultConfig.basemapConfig.name)

      this.map = new Map({
        basemap: MapDefaultConfig.defaultMapSettings.basemapId,
        // basemap: basemap,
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
      // let allLayers = this.initAllImageLayers("https://113.161.160.168:6444/arcgis/rest/services/AllLayes/AllDataLayers_v1/MapServer", [5,4,3]);
    }

    public initBasemapByUrl(url:string, imgUrl:string, basemapName: string): Basemap {

      var tiledLayer = new WebTileLayer({
        urlTemplate: url
      });

      let basemap = new Basemap({
        baseLayers: [
          tiledLayer
        ],
        thumbnailUrl: imgUrl,
        title: basemapName,
        id: basemapName,
      });
      return basemap;
    }

    public initAllImageLayers(sublayerIds: number[]) {
      if (this.allImageLayers) this.map.remove(this.allImageLayers);

      let sublayersToShow = sublayerIds.sort(function(a, b){return b - a}); //fix dynamicLayer error
      let sublayersConfig = []
      for (let i of sublayersToShow){
        sublayersConfig.push({
          id: i,
          visible: false,
          fields: ['Id']
        })
      }

      this.allImageLayers = new MapImageLayer({
        url: MapDefaultConfig.arcgisServerSettings.imageLayerUrl,
        sublayers: sublayersConfig
      });
      this.map.add(this.allImageLayers); 
      // let id = 5
      // const sublayer = mapLayers.findSublayerById(id);
      // console.log(sublayer)
      return this.allImageLayers;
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

    public spatialReferenceVn2000BDG(){
      return new SpatialReference({wkt: this.wkt}); 
    }

    public backToHome(){
      this.mapView.goTo({
        center: [MapDefaultConfig.defaultMapSettings.centerLon, MapDefaultConfig.defaultMapSettings.centerLat],
        zoom: MapDefaultConfig.defaultMapSettings.zoomLevel
      })
    }

    public locate(callback){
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

    public cancelLocate(){
      this._locate.cancelLocate();
    }

    public zoomIn(){
      this.mapView.zoom = ++this.mapView.zoom;
    }

    public zoomOut(){
      this.mapView.zoom = --this.mapView.zoom;
    }

    public createPopupContent(layername: string, data: object){
      let content = `
      <table class="table table-borderless popup-table">
        <tbody>
      `;
      for (const [key, value] of Object.entries(data)) {
        if (key != "shape"){
          content += `<tr>
          <td class="popup-content-title"><b>${this.translate.instant("data-management-"+key)}</b>:</td>`;

          if (!value){
            content += 
            `<td class="popup-content-title"><i>${this.translate.instant('global_no-infor')}</i></td>
            </tr>`
          } else if (typeof value == "string" || typeof value == "number"){
            content += 
            `<td class="popup-content-title">${value+""}</td>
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
    public onClick(callback){
      let view = this.mapView;
      view.on("click", function(evt){
        var screenPoint = evt.screenPoint;
        //console.log(evt.mapPoint.latitude)
        view.hitTest(screenPoint)
          .then(function(response){
            if (response.results.length) {
              var firstLayer = response.results[0];
              if (firstLayer.graphic.geometry) {
                var geometry = firstLayer.graphic.geometry;
                //highlight feature
                this.highlightFeature(geometry);
                //callback result
                var _graphic = response.results[0].graphic;

                if(_graphic.attributes) _graphic.attributes.Id = _graphic.attributes.Id.replace("{", "").replace("}", "").toLowerCase();
                callback(_graphic.attributes) 
              } else {
                callback(null);
              }
            } else {
              callback(null);
            }
          }.bind(this));
      }.bind(this));
    }
    /**for loop*/
    public queryData(geometry, selectedLayers, callback){
      this.resultOfClickData = null;
      var query = new Query(); 
      query.geometry = geometry; 
      query.spatialRelationship = "intersects"; 
      query.distance = 1000;
      query.units = "meters";
      query.outFields = ["*"];
      query.returnGeometry = true;

      for (let _layer of selectedLayers){
        let lyrView = _layer.layer as FeatureLayer;
        lyrView.queryFeatures(query).then(function(results){   
          if (results.features.length) {
            this.resultOfClickData = results.features[0].attributes
            callback(this.resultOfClickData)
            return
          } else {
            console.log('xét tiếp')
          }
        }.bind(this));
      }
      if (!this.resultOfClickData) callback(null)
    }
    /**await, async, for loop*/
    public async queryEachLayer(evt, selectedLayer){
      this.resultOfClickData = null;
      var query = new Query(); 
      query.geometry = evt.mapPoint; 
      query.spatialRelationship = "intersects"; 
      query.distance = 150;
      query.units = "meters";
      query.outFields = ["*"];
      query.returnGeometry = true;

      for (let item of selectedLayer){
        var queryTask = new QueryTask({
          url: MapDefaultConfig.arcgisServerSettings.imageLayerUrl + "/" + item.mapImageId
        })
        if (this.resultOfClickData) return this.resultOfClickData;
        await queryTask.execute(query)
        .then(function(results){
          if (results.features[0]){
            let id = results.features[0].attributes.Id.replace("{", "").replace("}", "").toLowerCase();
            this.resultOfClickData = {
              layer: item,
              featureId: id,
              geometry: results.features[0].geometry
            };
          } 
        }.bind(this))
        .catch(err => {
          this.resultOfClickData = null
        });
      }
      return this.resultOfClickData;
    }
    /**await, async, for loop, concurrently*/
    public async queryEachLayer2(evt, selectedLayer){
      this.resultOfClickData = null;
      let returnData = [];
      var query = new Query(); 
      query.geometry = evt.mapPoint; 
      query.spatialRelationship = "intersects"; 
      query.distance = 150;
      query.units = "meters";
      query.outFields = ["*"];
      query.returnGeometry = true;
      const wait = layer => {
          var queryTask = new QueryTask({
            url: MapDefaultConfig.arcgisServerSettings.imageLayerUrl + "/" + layer.mapImageId
          })
          
          return new Promise(resolve => queryTask.execute(query).then(function(results){
          
            if (results.features[0]) {
              console.log(results.features[0].attributes)
              returnData.push(results.features[0].attributes);
            }
          }.bind(this))
          .catch(err => {
            console.log(err)
          }))
      }
      
      const someFn = async (item) => {
        await wait(item)
      }
      
      await Promise.all(selectedLayer.map(itm => 
        someFn(itm))
      )
      return returnData
      

      // const wait = time => {
      //   return new Promise(resolve => setTimeout(resolve, time))
      // }
      
      // const someFn = async (item) => {
      //   await wait(2000)
      //   returnData.push(item)
      //   console.log(item)
      // }
      
      // // concurrently
      // await Promise.all(['first', 'second', 'third'].map(itm => someFn(itm)))
      // return returnData
    }
    
    public showingQueryResult(graphic){
      var geometry = graphic.geometry;
      //highlight feature
      this.highlightFeature(geometry);
    }

    public onclick_new1(evt, selectedLayer){
      this.resultOfClickData = null;
      var query = new Query(); 
      query.geometry = evt.mapPoint; 
      query.spatialRelationship = "intersects"; 
      query.distance = 150;
      query.units = "meters";
      query.outFields = ["*"];
      query.returnGeometry = true;
      Promise.all(
        selectedLayer.map(item => {
          return new Promise((resolve) => {
            var queryTask = new QueryTask({
              url: MapDefaultConfig.arcgisServerSettings.imageLayerUrl + "/" + item.mapImageId
            })
            if (this.resultOfClickData) return this.resultOfClickData;
            queryTask.execute(query)
            .then(function(results){
              if (results.features[0]) this.resultOfClickData = results.features[0].attributes;
            }.bind(this))
            .catch(err => {
              this.resultOfClickData = null
            });
        })
      })
      )
      return this.resultOfClickData;
    }

    public highlightFeature(geometry){
      let symbol;
      if (geometry.type === "polygon") {
        symbol = MapDefaultConfig.highlightFeature.polygon;
      } else if (geometry.type === "point"){
        symbol = MapDefaultConfig.highlightFeature.point;
      }
      if (this.highlightLayer) this.mapView.graphics.remove(this.highlightLayer);
      this.highlightLayer = new Graphic({
        geometry: geometry,
        symbol: symbol
      });
      this.mapView.graphics.add(this.highlightLayer);
    }

    public removeHighlightFeature(){
      if (this.highlightLayer) this.mapView.graphics.remove(this.highlightLayer);
    }

    public initDistrictBasemapImage(){
      let basemapImage = new MapImageLayer({
        url: MapDefaultConfig.arcgisServerSettings.url + "/district/MapServer"
      });
      this.map.add(basemapImage); 
      return basemapImage;
    }

    public initWardBasemapImage(){
      let basemapImage = new MapImageLayer({
        url: MapDefaultConfig.arcgisServerSettings.url + "/ward/MapServer"
      });
      this.map.add(basemapImage); 
      return basemapImage;
    }

    public initWardFeatureLayer(){
      var featureLayer = new FeatureLayer({
        url: MapDefaultConfig.arcgisServerSettings.url + "/ward/FeatureServer/0",
        outFields: MapDefaultConfig.arcgisServerSettings.fields,
      });
      return featureLayer;
    }

    public initFeatureLayer(url){
      var featureLayer = new FeatureLayer({
        url: url,
        outFields: MapDefaultConfig.arcgisServerSettings.fields,
      });
      return featureLayer;
    }

    public zoomToLayer(layer) {
      let view = this.mapView;
      layer.when(function() {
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

      projection.load().then(function() {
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

      projection.load().then(function() {
        let coord = projection.project(polygon.centroid, SpatialReference.WGS84);
        this.mapView.goTo({
          center: [coord['x'], coord['y']],
          zoom: zoom
        }, options)
      }.bind(this))
    }

    public resetDraw(){
      this.mapView.graphics.remove(this._drawGraphic);
      if (this._drawTool) this._drawTool.reset();
    }

    public clearDraw(){
      this.mapView.graphics.remove(this._drawGraphic);
    }

    public getGeometryFromCoordinates(coord: number[]){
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

    public drawPoint(callback){
      if (!this._drawTool) {
        this._drawTool = new Draw({
          view: this.mapView
        });
      }

      let action = this._drawTool.create("point", {mode: "click"});

      action.on('cursor-update', (evt) => {
        this.createPointGraphic(evt.coordinates);
      });

      action.on("draw-complete", function (evt) {
        let spatialRef = this.spatialReferenceVn2000BDG();
        
        let latlngArr = webMercatorUtils.xyToLngLat(evt.vertices[0][0], evt.vertices[0][1]);

        let geometry = this.createPointGraphic(evt.coordinates);
        
        this.transformProjectionPoint(latlngArr, SpatialReference.WGS84, spatialRef, (coord) => {
          callback(coord, geometry)
        })
      }.bind(this));
    }

    public drawPolygon(type, callback){
      if (!this._drawTool) {
        this._drawTool = new Draw({
          view: this.mapView
        });
      }

      let action = this._drawTool.create("polygon", {mode: type});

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

    public drawRectangle(callback){
      if (!this._drawTool) {
        this._drawTool = new Draw({
          view: this.mapView
        });
      }

      let action = this._drawTool.create("rectangle", {mode: "click"});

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

    public drawCircle(callback){
      if (!this._drawTool) {
        this._drawTool = new Draw({
          view: this.mapView
        });
      }

      let action = this._drawTool.create("circle", {mode: "click"});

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

    public createPointGraphic(coordinates): any {
      this.mapView.graphics.remove(this._drawGraphic);
      const point = {
        type: 'point',
        x: coordinates[0],
        y: coordinates[1],
        spatialReference: this.mapView.spatialReference
      };

      const symb = MapDefaultConfig.drawGraphic.point;
      
      this._drawGraphic = new Graphic({
        geometry: point,
        symbol: symb
      });
      this.mapView.graphics.add( this._drawGraphic);
      return  this._drawGraphic.geometry;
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
          spatialReference: this.mapView.spatialReference
        }),
        symbol: simpleMarkerSymbol
      });

      this.mapView.graphics.add(this._drawGraphic);
      return  this._drawGraphic.geometry
    }

    public createRectangleGraphic(event) {
      this.mapView.graphics.remove(this._drawGraphic);

      const simpleMarkerSymbol = MapDefaultConfig.drawGraphic.polygon;

      var vertices = event;
      
      if(vertices.length<2){
        return
      }

      var rings=[vertices[0],[vertices[0][0],vertices[1][1]],vertices[1],[vertices[1][0],vertices[0][1]]];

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
      return  this._drawGraphic.geometry;
    }

    public createCircleGraphic(event) {
      this.mapView.graphics.remove(this._drawGraphic);
      var vertices = event;
      if(vertices.length<2){
        return
      }
  
      var center = new Point({
        hasZ: false,
        hasM: false,
        x:vertices[0][0],
        y:vertices[0][1],
        spatialReference: this.mapView.spatialReference
      });

      var dis = center.distance(new Point({
        hasZ: false,
        hasM: false,
        x:vertices[1][0],
        y:vertices[1][1],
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

      return  this._drawGraphic.geometry;
    }

    public transformProjectionPoint(coord, fromProj, toProj, callback){
      var point = new Point({
        longitude: coord[0],
        latitude: coord[1],
        spatialReference: fromProj
      });
  
      projection.load().then(function() {
        let coordinates = projection.project(point, toProj);
        callback([coordinates['x'], coordinates['y']]);
      }.bind(this))
    }

    public transformProjectionPolygon(coord, fromProj, toProj, callback){
      let polygon = new Polygon({
        hasZ: false,
        hasM: false,
        rings: coord,
        spatialReference: fromProj
      });
      let polygonWgs84 = webMercatorUtils.webMercatorToGeographic(polygon) as Polygon;

      projection.load().then(function() {
        let coordinates = projection.project(polygonWgs84, toProj) as Polygon;
        callback(coordinates.rings[0]);
      }.bind(this))
    }

    public spatialQueryGetWardDistrict(geometry, callback) {
      let fl = new FeatureLayer({
        url: MapDefaultConfig.arcgisServerSettings.url + "/ward/FeatureServer/0",
        outFields: MapDefaultConfig.arcgisServerSettings.fields,
      });
      let query = fl.createQuery();
      query.geometry = geometry;  // the point location of the pointer
      query.spatialRelationship = "intersects";  // this is the default
      query.returnGeometry = true;
      query.outFields = [ "*" ];
    
      fl.queryFeatures(query).then(function(response){
        if (response.features.length > 0){
          let returnData = response.features[0].attributes;
          let district;

          for (let dis of District){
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
      query.outFields = [ "*" ];
    
      featureLayer.queryFeatures(query).then(function(response){
        let returnData = []
        for (let item of response.features) {
          returnData.push(item.attributes)
        }
        callback(returnData)
        this.showSpatialQueryResults(layerType, response);
      }.bind(this));
    }

    public showSpatialQueryResults(type, results){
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

    public clearSpatialQueryResults(){
      if (this._searchSpatialGraphic.length > 0){
        for (let item of this._searchSpatialGraphic){
          this.mapView.graphics.remove(item);
        }
      }  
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
      return this.http.post(url, data, {headers: headers});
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

      return this.http.get(url, {headers: headers});
    }

    public addFeatureToLayer(layerCode: string, layerSubCode: string, data) {
      const headers = new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + this.token
      });
        
      let url = this.mainApiUrl.concat(LayerConstant.LAYER_CREATE_DATA).replace("{layer_code}", layerCode);
      
      if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
      else url = url.replace("/{layer_subCode}", "");

      return this.http.post(url, data, {headers: headers});
    }

    public updateFeatureToLayer(layerCode: string, layerSubCode: string, featureId: string, updateData) {
      const headers = new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + this.token
      });
        
      let url = this.mainApiUrl.concat(LayerConstant.LAYER_UPDATE_DATA).replace("{layer_code}", layerCode).replace("{data_id}", featureId);
      
      if (layerSubCode) url = url.replace("{layer_subCode}", layerSubCode);
      else url = url.replace("/{layer_subCode}", "");

      return this.http.put(url, updateData, {headers: headers});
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

      return this.http.delete(url, {headers: headers});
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

      return this.http.post(url, formData, {headers: headers});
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

      return this.http.get(url, {headers: headers, responseType: 'blob'});
    }
  //#endregion
}
