import { Component, AfterViewInit, ViewChild, ElementRef, Input, SimpleChanges } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { PopupDataComponent } from '@reused/popup-data/popup-data.component';
import { LayerListComponent } from '../widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from '../widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from '../widgets/editor-widget/editor-widget.component';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import Point from '@arcgis/core/geometry/Point';
import { Basic } from '@core/lib/basic';
import { SelectedLayers } from '../shared/models/map';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';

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
  @ViewChild(SearchWidgetComponent) _searchWidget;
  @ViewChild(EditorWidgetComponent) _editorWidget;
  @Input() data: any;

  _map: any;
  _view: any;
  _layerId: string;
  _data: any = [];
  _layerUrl: string = "";
  _crs_BDG: any;
  _basemapImage: MapImageLayer;

  isShowLayerList: boolean = false;
  isShowSearchWidget: boolean = false;
  isShowEditorWidget: boolean = false;

  selectedFeatureLayer: SelectedLayers[] = [];
  clickData: object = {};

  constructor(readonly mapService: MapService, public layerListService:LayerListService, public pubSubService: PubSubService) {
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
  //#region Search Widget
  openLayerlist(){
    if (!this.isShowLayerList) {
      this._layerlist.open();
      this.isShowLayerList = !this.isShowLayerList;
    }
    else this._layerlist.close();
  }

  closeLayerlist(){
    this.isShowLayerList = false;
  }

  toggleLayer($event){
    let type = $event.type;
    let isVisible = $event.checked;
    if (type == "single") {
      let data = $event.data[0];
      if (isVisible){
        this.setVisibleLayer(data);
      } else {
        this.removeVisibleLayer(data)
      }
    } else if (type == "all"){
      let data = $event.data;
      this.removeAllVisibleLayer();
      if (isVisible){
        for (let item of data){
          this.setVisibleLayer(item);
        }
      }
    }
  }

  setVisibleLayer(data){
    let layer = this.mapService.initFeatureLayer(data.layerUrl);    
    if (!this.checkLayerVisible(data)){
      this._map.add(layer);
      this.selectedFeatureLayer.push({
        layer: layer,
        id: data.id
      })
    }
  }

  removeVisibleLayer(data){
    let layer;
    for (let item of this.selectedFeatureLayer) {
      if (item.id === data.id) layer = item.layer;
    }
    if (layer) this._map.remove(layer);
    this.selectedFeatureLayer = Basic.removeObj(this.selectedFeatureLayer, data)
  }

  removeAllVisibleLayer(){
    for (let item of this.selectedFeatureLayer) {
      this._map.remove(item.layer);
    }
    this.selectedFeatureLayer = [];
  }

  checkLayerVisible(data){
    let isVisible = false;
    for (let item of this.selectedFeatureLayer) {
      if (item.id === data.id) isVisible = true;
    }
    return isVisible;
  }
  //#endregion

  //#region Search Widget
  openSearchWidget(){
    if (!this.isShowSearchWidget) {
      this._searchWidget.open();
      this.isShowSearchWidget = !this.isShowSearchWidget;
    }
    else this._searchWidget.close();
  }
  
  closeSearchWidget(){
    this.isShowSearchWidget = false;
  }

  zoomToFeature($event){
    console.log($event.shape)
    let shape = $event.shape as ShapeModel;
    if (shape.type === "Point"){
      this.mapService.zoomToPoint(shape);
    }
  }
  //#endregion

  //#region Editor Widget
  openEditorWidget(){
    if (!this.isShowEditorWidget) {
       this._editorWidget.open(); 
       this.isShowEditorWidget = !this.isShowEditorWidget;
    }
    else this._editorWidget.close();
  }

  closeEditorWidget(){
    this.isShowEditorWidget = false;
  }

  addFeature($event){

  }
  //#endregion
}
