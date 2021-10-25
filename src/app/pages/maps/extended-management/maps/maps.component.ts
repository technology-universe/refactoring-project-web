import { Component, AfterViewInit, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerListModel, LayerEditorModel, ClickResultModel, ObjClassEvent } from '@shared/models/layerlist.model';
// import { PopupComponent } from '../popup/popup.component';
import { ShapeModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { ExtendedManagementService } from '../shared/services/extended-management.service';

@Component({
  selector: 'extended-management-maps',
  templateUrl: './maps.component.html',
  styleUrls: ['./maps.component.scss']
})
export class MapsComponent implements AfterViewInit {
  @Output() onSelectionEnterprise = new EventEmitter<any>();
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;
  // @ViewChild(PopupComponent) _popup;
  @ViewChild("selectboxDataLayerId") _selectboxDataLayer: SelectboxWSearchComponent;
  @ViewChild("selectboxEnterpriseId") _selectboxEnterprise: SelectboxWSearchComponent;

  isHiddenMap: boolean = true;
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
  selectionEnterprise: any = {id: ""};

  listDataLayers: LayerListModel[] = [];
  listEnterprises: any = [];

  constructor(public authService: AuthService, readonly mapService: MapService, public layerListService:LayerListService, private toast:ToastrService,
    private extMgntService: ExtendedManagementService) { 
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG(); 
  }

  ngAfterViewInit(): void {
    this.getListDataLayers();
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

  getListDataLayers(){
    try {
      this.layerListService.getListByFuncCode("FMITDA", "asc", "name", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDataLayers = result.data as LayerListModel[];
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

  getListEnterprises(layerCode: string, layerSubCode: string){
    try {
      this.extMgntService.getListBaseEnt(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listEnterprises = result.data;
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

  subscribeFromSelectionExtended(data: ObjClassEvent){
    this.selectionExtendedLayer = data.objClass;
  }

  setExtendedName(){
    let name = "";
    if (this.selectionExtendedLayer.name) name = this.selectionExtendedLayer.name.replace("Doanh nghiệp ", "");
    return name;
  }

  toggleShowHide() {
    this.isHiddenMap = !this.isHiddenMap;
  }

  onSelectDataLayer($event){
    this.selectionDataLayer = $event.data;
    this.changeShowingLayer();
    this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode);
    this._selectboxEnterprise.refresh();
  }

  onSelectEnterprise(enterprise: any){
    this.selectionEnterprise = enterprise;
  }

  subscribeFromSelectionEnterprise(enterprise){
    this.selectionEnterprise = enterprise;
    let shape = this.selectionEnterprise.shape as ShapeModel;
    this.highlightAndZoomToEnterprise(shape);
  }

  loadMapData(){
    if (this.selectedFeatureLayer) this._map.remove(this.selectedFeatureLayer);
    if (this.selectionDataLayer.layerUrl) {
      this.selectedFeatureLayer = this.mapService.initFeatureLayer(this.selectionDataLayer.layerUrl);
      this._map.add(this.selectedFeatureLayer);
      //zoom to layer
      let query = this.selectedFeatureLayer.createQuery();          
      query.where = "1=1";
      query.outSpatialReference = this._view.spatialReference;
      this.selectedFeatureLayer.queryFeatures(query).then(function(response){   
        this._view.goTo(response.features, {
          zoom: 13
        }).then(() => {
          let zoom = this._view.zoom;
          if (zoom < 13) this._view.zoom = 13;
        });       
      }.bind(this));
    }
  }

  changeShowingLayer(){
    this.selectedLayerToQuerySpatial = [];
    this.selectedLayerToQuerySpatial.push({
      code: this.selectionDataLayer.code,
      subCode: this.selectionDataLayer.subCode,
      name: this.selectionDataLayer.name
    })
    setTimeout(() => {
      if (this._map) this.loadMapData();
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
            this.publishSelectionEnterprise(this.selectionEnterprise)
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

  publishSelectionEnterprise(data) {
    this.onSelectionEnterprise.emit(data);
  }

  highlightAndZoomToEnterprise(shape: ShapeModel){
    this.mapService.highlightFeatureByShape(shape);
    if (shape.type === "Point") this.mapService.zoomToPoint(shape, 17)
    if (shape.type === "Polygon") this.mapService.zoomToPolygon(shape, 15)
  }

}
