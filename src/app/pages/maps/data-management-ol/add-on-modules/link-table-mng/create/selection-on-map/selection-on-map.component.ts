import { Component, AfterViewInit, ViewChild, ElementRef, Input, Output, EventEmitter } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import Map from '@arcgis/core/Map';
import { MapDefaultConfig } from '@core/map/map-config.constant';
import MapView from '@arcgis/core/views/MapView';
import Graphic from '@arcgis/core/Graphic';
import PictureMarkerSymbol  from '@arcgis/core/symbols/PictureMarkerSymbol';
import { Point, SpatialReference } from "@arcgis/core/geometry";
import * as projection from '@arcgis/core/geometry/projection';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'selection-on-map',
  templateUrl: './selection-on-map.component.html',
  styleUrls: ['./selection-on-map.component.scss']
})
export class SelectionOnMapComponent implements AfterViewInit {
  @Input() shape: ShapeModel;
  @Input() linkData: ChildTableModel;
  @Input() isDetail: boolean;
  @Output() onMapClicked = new EventEmitter<ShapeModel>();
  @ViewChild('mapChild') mapElementRef?: ElementRef;

  _map: any;
  _view: any;

  _pointMarkerGraphic?: Graphic;


  childLayer: LayerListModel = new LayerListModel;
  subscription: Subscription;

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private basicService: BasicService,
    private translate: TranslateService,
    
    private mapService: MapService,
    private layerListService:LayerListService,
    private pubSubService: PubSubService
    ) {
      if (typeof this.isDetail != "boolean") this.isDetail = false;
      this.subscription = this.pubSubService.onFillingCoordinatesSubjectEvent.subscribe((shape: ShapeModel)=>{
        this.addPointMarker(shape);
        this.zoomToPoint(shape, 12);
      });
    }

  ngAfterViewInit(): void {
    this.initMap();
  }

  initMap(){
    this._map = new Map({
      basemap: MapDefaultConfig.defaultMapSettings.basemapId,
    });
    this._view = new MapView({
      map: this._map,
      center: [
        MapDefaultConfig.defaultMapSettings.centerLon,
        MapDefaultConfig.defaultMapSettings.centerLat,
      ],
      zoom: MapDefaultConfig.defaultMapSettings.zoomLevel,
      container: this.mapElementRef?.nativeElement,
      highlightOptions: {
        color: [255, 241, 58],
        fillOpacity: 0.4
      },
      ui: {
        components: ['attribution'],
      }
    });
    this._view.constraints = {
      minZoom: 10,
      maxZoom: 19
    };
    if (!this.isDetail) {
      this._view.on("click", function(evt){
        let spatialRef = this.mapService.spatialReferenceVn2000BDG();
        this.mapService.transformProjectionPoint([evt.mapPoint.longitude, evt.mapPoint.latitude], SpatialReference.WGS84, spatialRef, (coord) => {
          // callback(coord);
              let shape = {
                type: "Point",
                coordinates: coord
              } as ShapeModel;
              this.addPointMarker(shape);
              let geom = this.mapService.getGeometryFromCoordinates(coord);
              this.mapService.spatialQueryGetWardDistrictWihtinVietnam(geom, (e) => {
                let returnData = {
                  shape: shape, ...e
                }
                this.onMapClicked.emit(returnData);
              })
        })
      }.bind(this));
    }
    this.getCurrentObjClass(this.linkData.code, this.linkData.subCode);
  }

  ngOnDestroy(): void {
    if (this._view) {
      this._view.destroy();
    }
    this.subscription.unsubscribe();
  }

  getCurrentObjClass(layerCode, layerSubCode) {
    this.layerListService.getObjClassByCodeAndSubCode(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as LayerListModel[];
        for (let oc of data) {
          if (oc.code.toLowerCase() === layerCode.toLowerCase()) {
            this.childLayer = oc;
            break;
          }
        }
        if (this.shape.coordinates) {
          this.addPointMarker(this.shape);
          this.zoomToPoint(this.shape, 12);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  addPointMarker(shape: ShapeModel, iconUrl?: string){
    if (this._pointMarkerGraphic) this._view.graphics.remove(this._pointMarkerGraphic);
    let coordinates = shape.coordinates;
    const point = {
      type: 'point',
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this.mapService.spatialReferenceVn2000BDG()
    };

    let symb;
    if (iconUrl) {
      symb = new PictureMarkerSymbol({
        url: iconUrl,
        height: 30,
        width: 30
      });
    } else {
      symb = MapDefaultConfig.drawGraphic.point;
    }
     
    this._pointMarkerGraphic = new Graphic({
      geometry: point,
      symbol: symb
    }); 

    this._view.graphics.add(this._pointMarkerGraphic);
  }

  zoomToPoint(shape: ShapeModel, zoom: number) {
    var point = new Point({
      latitude: shape.coordinates[1],
      longitude: shape.coordinates[0],
      spatialReference: this.mapService.spatialReferenceVn2000BDG()
    });

    var options = MapDefaultConfig.animationOptions;

    projection.load().then(function() {
      let coord = projection.project(point, SpatialReference.WGS84)
      this._view.goTo({
        center: [coord['x'], coord['y']],
        zoom: zoom
      }, options)
    }.bind(this))
  }

}
