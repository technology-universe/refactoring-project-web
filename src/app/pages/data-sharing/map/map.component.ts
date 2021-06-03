import { Component, AfterViewInit, ViewChild, ElementRef, Input, SimpleChanges } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { Point, Polygon } from "@arcgis/core/geometry";
import Graphic from '@arcgis/core/Graphic';
import PictureMarkerSymbol from '@arcgis/core/symbols/PictureMarkerSymbol';
import GeometryService from '@arcgis/core/tasks/GeometryService';
import ProjectParameters from '@arcgis/core/tasks/support/ProjectParameters';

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

  @Input() data: any;

  constructor(readonly mapService: MapService, public layerListService:LayerListService) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG(); 
  }

  ngAfterViewInit(): void {
    this.mapService.initDefaultMap(this.mapElementRef);
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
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
    console.log(changes.data.currentValue);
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
            popupTemplate: {
              // autocasts as new PopupTemplate()
              title: "{name}",
              content: [
                {
                  type: "fields",
                  fieldInfos: [
                    {
                      fieldName: "name"
                    },
                    {
                      fieldName: "address"
                    }
                  ]
                }
              ]
            }
          });  
          this._view.graphics.addMany([pointGraphic]);
        } else if (item.shape.type === "Polygon"){
      
          const polygon = new Polygon({
            hasZ: false,
            hasM: false,
            rings: item.shape.coordinates,
            spatialReference: this._crs_BDG 
          });
  
          // Create a symbol for rendering the graphic
          const fillSymbol = {
            type: "simple-fill", // autocasts as new SimpleFillSymbol()
            color: [227, 139, 79, 0.8],
            outline: {
              // autocasts as new SimpleLineSymbol()
              color: [255, 255, 255],
              width: 1
            }
          };

          delete item['shape'];

          // Add the geometry and symbol to a new graphic
          const polygonGraphic = new Graphic({
            geometry: polygon,
            symbol: fillSymbol,
            attributes: item,
            popupTemplate: {
              // autocasts as new PopupTemplate()
              title: "{name}",
              content: [
                {
                  type: "fields",
                  fieldInfos: [
                    {
                      fieldName: "name"
                    },
                    {
                      fieldName: "address"
                    }
                  ]
                }
              ]
            }
          });

          this._view.graphics.addMany([polygonGraphic]);
        }

      }
    }
  }
}
