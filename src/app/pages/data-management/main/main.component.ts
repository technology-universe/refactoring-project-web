import { Component, AfterViewInit, ViewChild, ElementRef, Input, SimpleChanges } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { Point, Polygon } from "@arcgis/core/geometry";
import { PopupDataComponent } from '@reused/popup-data/popup-data.component';
import { LayerListComponent } from '../layer-list/layer-list.component';
import Graphic from '@arcgis/core/Graphic';
import PictureMarkerSymbol from '@arcgis/core/symbols/PictureMarkerSymbol';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { Basic } from '@core/lib/basic';
import { SelectedLayers } from '../shared/models/map';
@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements AfterViewInit {

  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;
  @ViewChild(PopupDataComponent) _popup;
  @ViewChild(LayerListComponent) _layerlist;
  @Input() data: any;

  _map: any;
  _view: any;
  _layerId: string;
  _data: any = [];
  _layerUrl: string = "";
  _crs_BDG: any;
  _basemapImage: MapImageLayer;

  selectedFeatureLayer: SelectedLayers[] = [];
  clickData: object = {};

  constructor(readonly mapService: MapService, public layerListService:LayerListService) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG(); 
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.initMap();
    this.mapService.onClick((e) => {
      this.clickData = e;
      this._popup.open();
    })
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  initMap() {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false
    });
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
    this._basemapImage = this.mapService.initBasemapImage();
  }

  openLayerlist(){
    this._layerlist.open();
  }

  toggleLayer($event){
    let type = $event.type;
    let isVisible = $event.checked;
    if (type == "single") {
      let data = $event.data[0];
      if (isVisible){
        let layer = this.mapService.initFeatureLayer(data.layerUrl);    
        this._map.add(layer);
        this.selectedFeatureLayer.push({
          layer: layer,
          id: data.id
        })
      } else {
        this.selectedFeatureLayer = Basic.removeData(this.selectedFeatureLayer, data.id)
        let layer;
        for (let item of this.selectedFeatureLayer) {
          if (item.id === data.id) layer = item.layer;
        }
        if (layer) this._map.remove(layer);
      }
    } else if (type == "all"){
      console.log("check all")
    }
    
  }
}
