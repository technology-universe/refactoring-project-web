import { Component, AfterViewInit, ViewChild, ElementRef, Input, SimpleChanges } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { Point, Polygon } from "@arcgis/core/geometry";
import Graphic from '@arcgis/core/Graphic';
import PictureMarkerSymbol from '@arcgis/core/symbols/PictureMarkerSymbol';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import { MapDefaultConfig } from '@core/map/map-config.constant';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { PopupDataComponent } from '@reused/popup-data/popup-data.component';

@Component({
  selector: 'data-sharing-maps',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapComponent implements AfterViewInit {
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;
  _map: any;
  _view: any;
  _layerId: string;
  _data: any = [];
  _iconUrl: string = "";
  _crs_BDG: any;
  clickData: object = {};
  @ViewChild(PopupDataComponent) popup;
  @Input() data: any;

  constructor(readonly mapService: MapService, public layerListService:LayerListService) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG(); 
    
  }

  ngAfterViewInit(): void {
    this.mapService.initDefaultMap(this.mapElementRef);
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
    let basemapImage = new MapImageLayer({
      url: MapDefaultConfig.arcgisServerSettings.url + "/HanhChinh/MapServer"
    });
    this._map.add(basemapImage); 

    var featureLayer = new FeatureLayer({
      url: MapDefaultConfig.arcgisServerSettings.url + "/cayxang/FeatureServer/0",
      outFields: ["*"],
    });
    this._map.add(featureLayer);

    let view = this._view;
    let glob = this;
    view.on("click", function(evt){
      var screenPoint = evt.screenPoint;
      view.hitTest(screenPoint)
        .then(function(response){
          if (response.results.length) {
            var graphic = response.results[0].graphic;
            this.clickData = graphic.attributes;
            this.popup.open();
            console.log(this.clickData)
          }
        }.bind(this));
    }.bind(this));
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  ngOnChanges(changes: SimpleChanges) {     
    this._data = changes.data.currentValue.data;
    this._layerId = changes.data.currentValue.layerId;
    this._iconUrl = "assets/icon-layer/" + changes.data.currentValue.iconUrl;
    this.loadMapData(this._data)
    // You can also use layerId.previousValue and 
    // layerId.firstChange for comparing old and new values
  }

  loadMapData(data){
    if (data) {
      this._view.graphics.removeAll();
      for (let item of data){
        if (item.shape.type === "Point"){
          let point = new Point( {
            longitude: item.shape.coordinates[0],
            latitude: item.shape.coordinates[1],
            spatialReference: this._crs_BDG 
          })

          let symbol = new PictureMarkerSymbol({
              url: this._iconUrl,
              width: "15px",
              height: "15px"
            })
          

          const pointGraphic = new Graphic({
            geometry: point,
            symbol: symbol,
            attributes: item,
            popupTemplate: this.mapService.createPopupContent("", item)
          });  
          this._view.graphics.addMany([pointGraphic]);
        } else if (item.shape.type === "Polygon"){
      
          const polygon = new Polygon({
            hasZ: false,
            hasM: false,
            rings: item.shape.coordinates,
            spatialReference: this._crs_BDG 
          });
  
          const fillSymbol = {
            type: "simple-fill",
            color: [227, 139, 79, 0.8],
            outline: {
              color: [255, 255, 255],
              width: 1
            }
          };

          delete item['shape'];

          const polygonGraphic = new Graphic({
            geometry: polygon,
            symbol: fillSymbol,
            attributes: item,
            popupTemplate: this.mapService.createPopupContent("", item)
          });

          this._view.graphics.addMany([polygonGraphic]);
        }

      }
    }
  }
}
