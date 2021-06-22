import { Component, AfterViewInit, ViewChild, ElementRef, Input } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { PopupDataComponent } from '@reused/popup-data/popup-data.component';
import { LayerListComponent } from '../widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from '../widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from '../widgets/editor-widget/editor-widget.component';
import { PopupEditorComponent } from '@reused/popup-editor/popup-editor.component';
import { Basic } from '@core/lib/basic';
import { SelectedLayers } from '../shared/models/map.model';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { ToastrService } from 'ngx-toastr';
import { LayerListModel, LayerCodeModel, ClickResultModel } from '@shared/models/layerlist.model';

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
  @ViewChild(PopupEditorComponent) _popupEditor;
  @Input() data: any;

  _map: any;
  _view: any;
  _layerId: string;
  _data: any = [];
  _layerUrl: string = "";
  _crs_BDG: any;
  _basemapImage: any;

  isShowLayerList: boolean = false;
  isShowSearchWidget: boolean = false;
  isShowEditorWidget: boolean = false;

  selectedFeatureLayer: SelectedLayers[] = [];
  selectedLayersObjClass: LayerCodeModel[] = [];
  clickData: object = {};
  clickLayerName: string = "";

  selectedLayerToEditor: LayerListModel;
  addingFeatureData: any;

  constructor(readonly mapService: MapService, public layerListService:LayerListService, public pubSubService: PubSubService, 
    private toast:ToastrService) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG(); 
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.initMap();
    this.mapService.onClick((e) => {
      if (e) {
        this.getClickData(e);
      } else {
        this._popup.close();
      }
    })
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }
  //#region Main Func
  initMap() {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false
    });
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
    this._basemapImage = this.mapService.initBasemapImage();
  }

  getClickData(e){
    try {
      this.mapService.getDataOnMapClick(e.Id, this.selectedLayersObjClass).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ClickResultModel;
          if (data.data) {
            this.clickData = data.data;
            this.clickLayerName = data.objClass.code;
            this._popup.open(this.clickLayerName, this.clickData, data.objClass.code, data.objClass.subCode);
          }
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  closeOtherWidgets(openWidget: string) {
    switch (openWidget) {
      case "layerlist":
        this._searchWidget.close();
        this._editorWidget.close();
        break;
      case "search-widget":
        this._layerlist.close();
        this._editorWidget.close();
        break;
      case "editor-widget":
        this._layerlist.close();
        this._searchWidget.close();
        break;
      default:
        break;
    }
  }

  closePopupData(){
    this.mapService.removeHighlightFeature();
  }
  //#endregion
  
  //#region Layerlist
  openLayerlist(){
    if (!this.isShowLayerList) {
      this._layerlist.open();
      this.isShowLayerList = !this.isShowLayerList;
      this.closeOtherWidgets("layerlist");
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

  setVisibleLayer(data: LayerListModel){
    let layer = this.mapService.initFeatureLayer(data.layerUrl);    
    if (!this.checkLayerVisible(data)){
      this._map.add(layer);
      this.selectedFeatureLayer.push({
        layer: layer,
        id: data.id,
      })
      this.selectedLayersObjClass.push({
        code: data.code,
        subCode:data.subCode
      });
      console.log(this.selectedLayersObjClass)

    }
  }

  removeVisibleLayer(data: LayerListModel){
    let layer;
    for (let item of this.selectedFeatureLayer) {
      if (item.id === data.id) layer = item.layer;
    }
    if (layer) this._map.remove(layer);
    this.selectedFeatureLayer = Basic.removeObj(this.selectedFeatureLayer, data);
    this.selectedLayersObjClass = this.removeObj(this.selectedLayersObjClass, data)
  }

  removeAllVisibleLayer(){
    for (let item of this.selectedFeatureLayer) {
      this._map.remove(item.layer);
    }
    this.selectedFeatureLayer = [];
    this.selectedLayersObjClass = [];
  }

  checkLayerVisible(data){
    let isVisible = false;
    for (let item of this.selectedFeatureLayer) {
      if (item.id === data.id) isVisible = true;
    }
    return isVisible;
  }

  removeObj(array: LayerCodeModel[], obj: LayerListModel) {
    if (obj.subCode) {
      return array.filter(item => (item.code != obj.code && item.subCode != obj.subCode));
    } else {
      return array.filter(item => item.code != obj.code);
    }
  }
  //#endregion

  //#region Search Widget
  openSearchWidget(){
    if (!this.isShowSearchWidget) {
      this._searchWidget.open();
      this.isShowSearchWidget = !this.isShowSearchWidget;
      this.closeOtherWidgets("search-widget");
    }
    else this._searchWidget.close();
  }
  
  closeSearchWidget(){
    this.isShowSearchWidget = false;
  }

  zoomToFeature($event){
    let shape = $event.shape as ShapeModel;
    if (shape.type === "Point"){
      this.mapService.zoomToPoint(shape, 17);
    } else if (shape.type === "Polygon") {
      this.mapService.zoomToPolygon(shape, 15);
    }
  }
  //#endregion

  //#region Editor Widget
  openEditorWidget(){
    if (!this.isShowEditorWidget) {
       this._editorWidget.open(); 
       this.isShowEditorWidget = !this.isShowEditorWidget;
       this.closeOtherWidgets("editor-widget");
    }
    else this._editorWidget.close();
  }

  onSelectLayerEditor($event){
    console.log($event)
    this.selectedLayerToEditor = $event;
    let shapeType = this.selectedLayerToEditor.shapeType;
    if (shapeType == "Point"){
      this.mapService.drawPoint((e)=> {
        this.addingFeatureData = e;
        this._editorWidget.onAddingFeature(this.addingFeatureData);
      })
    } 
    if (shapeType == "Polygon"){
      
    }
  }

  onActionEditor($event){
    console.log($event)
    if ($event.type == "submit") {
      this.addFeature();
    }
    if ($event.type == "refresh") {
      this.mapService.resetDraw();
      this.onSelectLayerEditor(this.selectedLayerToEditor);
    }
    if ($event.type == "cancel") {
      this.mapService.resetDraw();
    }
  }

  onSubmitPopupEditor($event){
    console.log($event)
  }

  closeEditorWidget(){
    this.isShowEditorWidget = false;
  }

  closePopupEditor($event){

  }

  addFeature(){
    let obj = {
      objectId: 1000,
      name: "Chợ test add from map",
      address: "42 PNT",
      type: {
        code: "CHO_A"
      },
      shape: {
        type: "Point",
        coordinates: this.addingFeatureData
      },
      status: 1,
      district: {
        code: "718"
      },
      area: 101,
    }
    console.log(obj);
    //xử lý obj trước khi thêm mới
    try {
      this.mapService.addFeatureToLayer(this.selectedLayerToEditor.code, obj).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion
}
