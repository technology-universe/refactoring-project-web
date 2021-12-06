import { Component, AfterViewInit, ViewChild, ElementRef, Input, Output, EventEmitter } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerEditorModel, ClickResultModel } from '@shared/models/layerlist.model';
// import { PopupComponent } from '../popup/popup.component';
import { ToastrService } from 'ngx-toastr';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { ShapeModel, ShapeModelPoint } from '@app/pages/major-handling/shared/models/document.model';
import { AdvancedPieChartComponent } from '@swimlane/ngx-charts';

@Component({
  selector: 'data-apprasal-maps',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapAppraisalComponent implements AfterViewInit {
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;
  // @ViewChild(PopupComponent) _popup;
  // @Input() data: any;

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
  selectedLayersObjClass: LayerEditorModel[] = [];
  clickData: object = {};
  clickLayerName: string = "";
  isEditing: boolean = false;
  addingFeatureDistWard: any;
  addingFeatureData: any;
  @Output() onMapClicked = new EventEmitter<ShapeModel>();
  @Input()
  get coord(): any { return this._coord }
  set coord(coord) {
    if (coord != null) {
      // debugger
      let shape = {
        type: "Point",
        coordinates: coord
      } as ShapeModelPoint;
      this.mapService.addPointMarker(shape);

    }
  }
  private _coord = null;

  @Input()
  get isEdit(): any { return this._isEdit }
  set isEdit(data) {
    if (data != null) {
      debugger
      this.isEditing = data;
    }
  }
  private _isEdit: any = null;
  constructor(public authService: AuthService, readonly mapService: MapService, public layerListService: LayerListService, private toast: ToastrService, public translate: TranslateService) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG();
  }

  ngOnInit(): void {
    // setTimeout(() => {
    //   if (this._map) this.loadMapData();
    // }, 500);
  }

  ngAfterViewInit(): void {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false
    });
    // this.addPoint();
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
    //this._basemapImage = this.mapService.initDistrictBasemapImage();


    this.mapService.onClickGetCoord(coord => {
      debugger
      if (this.isEditing) {
        this.tranferData(coord)
      }
    });

  }
  tranferData(coor) {
    let geom = this.mapService.getGeometryFromCoordinates(coor);
    this.mapService.spatialQueryGetWardDistrict(geom, (e) => {
      let result = {
        distWard: e,
        coord: coor,
        type: "Point",
      } as ShapeModel;
      let shape = {
        type: "Point",
        coordinates: coor
      } as ShapeModelPoint;
      this.mapService.addPointMarker(shape);
      this.onMapClicked.emit(result);
    })
  }

  // let data = [parseFloat(coord.longitude), parseFloat(coord.latitude)];
  // let geom = this.mapService.getGeometryFromCoordinates(data);
  // this.mapService.spatialQueryGetWardDistrict(geom, (e) => {
  //   let result = {
  //     distWard: e,
  //     coord: data
  //   }
  //   this.onAddingFeature(result);
  // })

  // addPoint() {
  //   this.mapService.drawPoint((coord, geometry) => {
  //     this.addingFeatureData = coord;
  //     this.mapService.spatialQueryGetWardDistrict(geometry, (e) => {
  //       this.addingFeatureDistWard = e;
  //       let result = {
  //         type: "Point",
  //         distWard: this.addingFeatureDistWard,
  //         coord: this.addingFeatureData
  //       }
  //       this.onMapClicked.emit(result);
  //     })
  //   })
  // }
  refes() {
    this.mapService.resetDraw();
    // this.addPoint();
    // this.onSelectLayerEditor({
    //   mode: EditorWidgetConfig.mode.handmade,
    //   data: this.selectedLayerToEditor
    // });
  }

  isDataLayer(): boolean {
    if (!this._layerData) return true;
    else {
      if (this._layerData.layerUrl) return true;
      else return false;
    }

  }

  // getClickData(e){
  //   try {
  //     this.mapService.getDataOnMapClick(e.Id, this.selectedLayersObjClass).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         let data = result.data as ClickResultModel;
  //         if (data.data) {
  //           this.clickData = data.data;
  //           this.clickLayerName = data.objClass.name;
  //           this._popup.open(this.clickLayerName, this.clickData, data.objClass.code, data.objClass.subCode);
  //         }
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
  //       else this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  // loadMapData(){
  //   if (this.selectedFeatureLayer) this._map.remove(this.selectedFeatureLayer);
  //   this._popup.close();
  //   if (this._layerData.layerUrl) {
  //     this.selectedFeatureLayer = this.mapService.initFeatureLayer(this._layerData.layerUrl);
  //     this._map.add(this.selectedFeatureLayer);
  //     // zoom to layer
  //     let query = this.selectedFeatureLayer.createQuery();          
  //     query.where = "1=1";
  //     query.outSpatialReference = this._view.spatialReference;
  //     this.selectedFeatureLayer.queryFeatures(query).then(function(response){   
  //       this._view.goTo(response.features, {
  //         zoom: 13
  //       }).then(() => {
  //         let zoom = this._view.zoom;
  //         if (zoom < 13) this._view.zoom = 13
  //       });       
  //     }.bind(this));
  //   }
  // }

  // subscribe(data: LayerListModel){
  //   this._layerData = data;
  //   this.selectedLayersObjClass = [
  //     {
  //       code: data.code,
  //       subCode: data.subCode,
  //       name: data.name
  //     }
  //   ]
  //   setTimeout(() => {
  //     if (this._map) this.loadMapData();
  //   }, 500);
  // }

  // closePopupData(){
  //   this.mapService.removeHighlightFeature();
  // }

}