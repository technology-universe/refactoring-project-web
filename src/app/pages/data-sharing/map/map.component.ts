import { Component, AfterViewInit, ViewChild, ElementRef, Input, SimpleChanges } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerListModel, LayerCodeModel, ClickResultModel } from '@shared/models/layerlist.model';
import { PopupDataComponent } from '@reused/popup-data/popup-data.component';
import { ToastrService } from 'ngx-toastr';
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
  @ViewChild(PopupDataComponent) _popup;
  @Input() data: any;

  _map: any;
  _view: any;
  _layerCode: string;
  _data: any = [];
  _layerUrl: string = "";
  _layerId: string = "";
  _layerData: LayerListModel;
  _crs_BDG: any;
  _basemapImage: MapImageLayer;

  selectedFeatureLayer: FeatureLayer;
  selectedLayersObjClass: LayerCodeModel[] = [];
  clickData: object = {};
  clickLayerName: string = "";

  constructor(readonly mapService: MapService, public layerListService:LayerListService, private toast:ToastrService) {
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
      this._popup.open("", e);
      if (e) {
        this.getClickData(e);
      } else {
        this._popup.close();
      }
    })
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

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  // ngOnChanges(changes: SimpleChanges) {     
  //   this._data = changes.data.currentValue.data;
  //   this._layerId = changes.data.currentValue.layerId; 
  //   console.log(this._layerId)
  // }

  loadMapData(){
    if (this.selectedFeatureLayer) this._map.remove(this.selectedFeatureLayer);
    if (this._layerData.layerUrl != "https://113.161.160.168:6444/arcgis/rest/services") {
      this.selectedFeatureLayer = this.mapService.initFeatureLayer(this._layerData.layerUrl);
      this._map.add(this.selectedFeatureLayer);
      // this.mapService.zoomToLayerExtent(this.selectedFeatureLayer)
    }
    
  }

  subscribe(data: LayerListModel){
    this._layerData = data;
    this.selectedLayersObjClass = [
      {
        code: data.code,
        subCode: data.subCode
      }
    ]
    if (this._map) this.loadMapData();
  }

  closePopupData(){
    this.mapService.removeHighlightFeature();
  }

}
