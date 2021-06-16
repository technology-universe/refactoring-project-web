import { ElementRef, Injectable } from '@angular/core';
import { IMapPoint } from '../interfaces/iMapPoint';
import { MapDefaultConfig } from '../map-config.constant';
import config from '@arcgis/core/config.js';
import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import BasemapToggle from '@arcgis/core/widgets/BasemapToggle';
import Zoom from '@arcgis/core/widgets/Zoom';
import ScaleBar from '@arcgis/core/widgets/ScaleBar';
import Graphic from '@arcgis/core/Graphic';
import PopupTemplate from '@arcgis/core/PopupTemplate';
import { SpatialReference, Point } from "@arcgis/core/geometry";
import { TranslateService } from '@ngx-translate/core';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import Locate from '@arcgis/core/widgets/Locate';
import { ShapeModel } from '@shared/models/global.model';
import * as projection from '@arcgis/core/geometry/projection';


@Injectable({
  providedIn: 'root'
})
export class MapService {
  map?: Map;
  mapView?: MapView;
  randomPointsLayer?: FeatureLayer;
  mapOptions?: any = {};
  _locate?: Locate;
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

  constructor(public translate: TranslateService) {}

  public initDefaultMap(mapElementRef?: ElementRef, options?: any): void {
    // IMPORTANT: the directory path may be different between your product app and your dev app
    // config.assetsPath = "assets/";
    config.assetsPath = '/assets';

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
      ui: {
        components: ['attribution'],
      }
    });
  }

  // Create instances of widgets and add them to the MapView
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

  public removeAllPoints(zoomToDefaultExtent: boolean): void {
    this.map?.removeAll();

    if (zoomToDefaultExtent) {
      this.mapView?.goTo({
        center: [
          MapDefaultConfig.defaultMapSettings.centerLon,
          MapDefaultConfig.defaultMapSettings.centerLat,
        ],
        zoom: MapDefaultConfig.defaultMapSettings.zoomLevel,
      });
    }
  }

  public async addPointsToMap(mapPoints: Array<IMapPoint>): Promise<void> {
    this.removeAllPoints(false);

    const graphics = mapPoints.map((point, i) => {
      return new Graphic({
        attributes: {
          ObjectId: i + 1,
          location: point.location,
        },
        geometry: {
          type: 'point',
          longitude: point.lon,
          latitude: point.lat,
        },
      } as any);
      // TODO: Check error "Type is not assignable to type 'GeometryProperties'. Object literal may only specify known properties, and
      // 'type' does not exist in type 'RendererProperties'."
    });

    const randomPointsLayer = new FeatureLayer({
      source: graphics,
      objectIdField: 'OBJECTID',
      renderer: {
        type: 'simple',
        symbol: {
          type: 'simple-marker',
          color: '#ffff00',
          size: '12px',
          outline: {
            color: '#0d0d0d',
            width: 1.5,
          },
        },
      } as any,
      // TODO: Check error "Type is not assignable to type 'RendererProperties'. Object literal may only specify known properties, and
      // 'type' does not exist in type 'RendererProperties'."
      popupTemplate: {
        title: 'Map points',
        content: [
          {
            type: 'fields',
            fieldInfos: [
              {
                fieldName: 'location',
                label: 'Location',
                visible: true,
              },
              {
                fieldName: 'latitude',
                label: 'Latitude',
                visible: true,
              },
              {
                fieldName: 'longitude',
                label: 'longitude',
                visible: true,
              },
            ],
          },
        ],
      },
    });

    this.map?.layers.add(randomPointsLayer);

    await this.zoomToLayerExtent(randomPointsLayer);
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

  public onClick(callback){
    let view = this.mapView;
    view.on("click", function(evt){
      var screenPoint = evt.screenPoint;
      console.log(evt.mapPoint.latitude)
      view.hitTest(screenPoint)
        .then(function(response){
          if (response.results.length) {
            var graphic = response.results[0].graphic;
            callback(graphic.attributes) 
          }
        }.bind(this));
    }.bind(this));
  }

  public initBasemapImage(){
    let basemapImage = new MapImageLayer({
      url: MapDefaultConfig.arcgisServerSettings.url + "/HanhChinh30/MapServer"
    });
    this.map.add(basemapImage); 
    return basemapImage;
  }

  public initFeatureLayer(url){
    var featureLayer = new FeatureLayer({
      url: MapDefaultConfig.arcgisServerSettings.url + url,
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

  public zoomToPoint(shape: ShapeModel) {
    var point = new Point({
      latitude: shape.coordinates[1],
      longitude: shape.coordinates[0],
      spatialReference: this.spatialReferenceVn2000BDG()
    });

    var options = {
      animate: true,
      duration: 200,
    };

    projection.load().then(function() {
      let coord = projection.project(point, SpatialReference.WGS84)
      this.mapView.goTo({
        center: [coord['x'], coord['y']],
        zoom: 15
      }, options)
    }.bind(this))
  }
}
