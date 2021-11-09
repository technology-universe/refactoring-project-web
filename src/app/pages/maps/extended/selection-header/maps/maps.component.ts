import { Component, AfterViewInit, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerListModel, LayerEditorModel, ClickResultModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { FormSubscribedModel } from '../../shared/models/extended-management.model';
// import { PopupComponent } from '../popup/popup.component';
import { ShapeModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ExtendedManagementService } from '../../shared/services/extended-management.service';
import { PopupComponent } from './popup/popup.component';

@Component({
  selector: 'extended-management-maps',
  templateUrl: './maps.component.html',
  styleUrls: ['./maps.component.scss']
})
export class MapsComponent implements AfterViewInit {
  @Output() onBackToForm = new EventEmitter<any>();
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;

  @ViewChild(PopupComponent) _popup: PopupComponent;
  _map: any;
  _view: any;
  _layerCode: string;
  _data: any = [];
  _layerUrl: string = "";
  _layerId: string = "";
  _crs_BDG: any;
  _basemapImage: MapImageLayer;
  selectedFeatureLayer: FeatureLayer;
  selectedLayerToQuerySpatial: LayerEditorModel[] = [];
  clickData: any = {};

  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionDataLayer: LayerListModel = new LayerListModel;
  selectionEnterprise: any = {};
  extendedData: any = {};
  // selectionShape:
  publishData: FormSubscribedModel = new FormSubscribedModel;

  constructor(public authService: AuthService, readonly mapService: MapService, public layerListService:LayerListService, private toast:ToastrService,
    private extMgntService: ExtendedManagementService) { 
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG(); 
  }

  ngAfterViewInit(): void {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false
    });
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;

    this.mapService.onClick((e) => {
      if (e) {
        this.getClickData(e);
      } else {
        //this._popup.close();
      }
    })
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  backToForm(){
    this.onBackToForm.emit(this.publishData);
  }

  getDataFromExtended(code, layerCode, layerSubCode, showPopup: boolean){
    try {
      this.mapService.getFeatureOfLayerByCode(code, layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data[0]) {
            this.extendedData = result.data[0];
          } else {
            this.extendedData = null;
          }
          if (showPopup) {
            let shape;
            if (this.selectionEnterprise.shape) shape = this.selectionEnterprise.shape;
            if (this.selectionEnterprise.shapeCoords) shape = this.mapService.stringToCoord(this.selectionDataLayer.shapeType, this.selectionEnterprise.shapeCoords) as ShapeModel;
            this.highlightAndZoomToEnterprise(shape, false);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  //#region Event 
  subscribedFromSelectionEnterprise(data: FormSubscribedModel){
    this.selectionExtendedLayer = data.extendedLayer;
    this.selectionDataLayer = data.dataLayer;
    this.selectionEnterprise = data.enterprise;
    this.getDataFromExtended(this.selectionEnterprise.code, this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode, false);
    this.publishData = data;
    this.changeShowingLayer();
  }
  //#endregion

  //#region Maps
  loadMapData(){
    if (this.selectedFeatureLayer) this._map.remove(this.selectedFeatureLayer);
    if (this.selectionDataLayer.layerUrl) {
      this.selectedFeatureLayer = this.mapService.initFeatureLayer(this.selectionDataLayer.layerUrl);
      this._map.add(this.selectedFeatureLayer);
    }
  }

  changeShowingLayer(){
    this.selectedLayerToQuerySpatial = [];
    this.selectedLayerToQuerySpatial.push({
      code: this.selectionDataLayer.code,
      subCode: this.selectionDataLayer.subCode,
      name: this.selectionDataLayer.name
    })
    if (this._map) this.loadMapData();
    setTimeout(() => {
      let shape = this.mapService.stringToCoord(this.selectionDataLayer.shapeType, this.selectionEnterprise.shapeCoords) as ShapeModel;
      this.highlightAndZoomToEnterprise(shape, true);
    }, 500);
  }

  getClickData(e){
    try {
      this.mapService.getDataOnMapClick(e.Id, this.selectedLayerToQuerySpatial).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ClickResultModel;
          if (data.data) {
            this.selectionEnterprise = data.data;
            this.getDataFromExtended(data.data.code, this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode, true);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  highlightAndZoomToEnterprise(shape: ShapeModel, isZoom: boolean){
    this.mapService.highlightFeatureByShape(shape);
    if (isZoom) {
      if (shape.type === "Point") this.mapService.zoomToPoint(shape, 17)
      if (shape.type === "Polygon") this.mapService.zoomToPolygon(shape, 15);
    }   
    this._popup.open(this.extendedData, this.publishData)
  }

  closePopupData(){
    this.mapService.removeHighlightFeature();
  }
  //#endregion

}
