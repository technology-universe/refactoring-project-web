import { Component, AfterViewInit, ViewChild, ElementRef, Input, SimpleChanges } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { Point, Polygon } from "@arcgis/core/geometry";
import { PopupDataComponent } from '@reused/popup-data/popup-data.component';
import Graphic from '@arcgis/core/Graphic';
import PictureMarkerSymbol from '@arcgis/core/symbols/PictureMarkerSymbol';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';

@Component({
  selector: 'data-sharing-maps',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapComponent implements AfterViewInit {
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;
  @ViewChild(PopupDataComponent) popup;
  @Input() data: any;

  _map: any;
  _view: any;
  _layerCode: string;
  _data: any = [];
  _layerUrl: string = "";
  _crs_BDG: any;
  _basemapImage: MapImageLayer;

  selectedFeatureLayer: FeatureLayer;
  clickData: object = {};

  constructor(readonly mapService: MapService, public layerListService:LayerListService) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG(); 
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false
    });
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
    //this._basemapImage = this.mapService.initBasemapImage();

    this.mapService.onClick((e) => {
      this.clickData = e;
      this.popup.open("", e);
    })
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  ngOnChanges(changes: SimpleChanges) {     
    this._data = changes.data.currentValue.data;
    this._layerCode = changes.data.currentValue.layerCode;
    this._layerUrl = changes.data.currentValue.layerUrl;
    if (this._map) this.loadMapData()
  }

  loadMapData(){
    if (this.selectedFeatureLayer) this._map.remove(this.selectedFeatureLayer);

    this.selectedFeatureLayer = this.mapService.initFeatureLayer(this._layerUrl);

    this._map.add(this.selectedFeatureLayer);

    // this.mapService.zoomToLayer(this.selectedFeatureLayer)
  }

}
