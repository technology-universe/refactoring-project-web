import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { PopupComponent } from './popup/popup.component';
import { LayerListModel, LayerEditorModel, ClickResultModel } from '@shared/models/layerlist.model';
import { Tile, VectorImage } from 'ol/layer';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import TileSource from 'ol/source/Tile';
import { MapServiceOL } from '@app/core/map-ol/services/map.service';
import { Feature } from 'ol';
import * as StyleConstant from '@app/core/map-ol/constants/style.const';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapComponent implements AfterViewInit {
  //extended layer, data layer and baseent
  extendedCode: string = "";
  entCode: string = "";
  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionDataLayer: LayerListModel = new LayerListModel;
  selectionEnterprise: any = {};
  extendedData: any = {};
  // baseEntData: BaseEntModel = new BaseEntModel;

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

  returnPage: number = 1;
  returnSearch: string = "";
  
  //#region Variable

  //#region Variable (Map)

  // private _map: Map;
  // private _view: View;
  private _districtTileLayer: Tile<TileSource>;
  private _wardTileLayer: Tile<TileSource>;
  private _districtVectorImageLayer: VectorImage<VectorSource>;
  private _wardVectorImageLayer: VectorImage<VectorSource>;
  private _singleHighlightLayer: VectorLayer<VectorSource>;

  //#endregion

  //#region Variable (Permission)

  currentRole: string = "";

  //#endregion

  //#region Variable (Layer)

  listLayers: LayerListModel[] = [];
  sortedListLayers: LayerListModel[] = [];
  // selectedLayerFieldsSearch: LayerFieldsModel[];

  private _isShowLayerList: boolean = false;
  private _isShowSearchWidget: boolean = false;
  private _isShowEditorWidget: boolean = false;

  // private _coordinateData: MapClickedModel;
  private _selectedLayerToEditor: LayerListModel;
  private _selectedLayerToUpdate: LayerListModel;

  //#endregion

  //#endregion


  constructor(
    private extendedDataService: ExtendedDataService,
    private extendedManagementService: ExtendedManagementService,
    private authService: AuthService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    readonly mapService: MapService,
    readonly mapServiceOL: MapServiceOL,
    public layerListService:LayerListService) { 
      this.activatedRoute.params.subscribe(params => {
        this.extendedCode = params.extendedCode;
        this.entCode = params.entCode;
        this.getBaseEntByCode(this.entCode)
      })

      this.activatedRoute.queryParams.subscribe(data => {
        this.returnPage = data.returnPage ? parseInt(data.returnPage) : 1;
        this.returnSearch = data.returnSearch ? data.returnSearch : "";
      })
    }

  ngAfterViewInit(): void {
    // this.mapService.initDefaultMap(this.mapElementRef, {
    //   showZoom: false
    // });
    // this.mapService.addAllMapWidgets();
    // this.mapService.initDistrictBasemapImage();
    // this._map = this.mapService.map;
    // this._view = this.mapService.mapView;

    // this.mapService.onClick((e) => {
    //   if (e) {
    //     this.getClickData(e);
    //   } else {
    //     this._popup.close();
    //   }
    // })
    this.registryView();
    this.registryMap();
    this.registryMapEvent();
    this.registryBaseLayer();
    this.registryFunctionLayer();
    this.registryFunctionLayerEvent();
  }

  // ngOnDestroy(): void {
  //   if (this.mapService.mapView) {
  //     this.mapService.mapView.destroy();
  //   }
  // }


  //#region Map

  registryView() {
    this._view = this.mapServiceOL.initDefaultView();
  }

  registryMap() {
    this._map = this.mapServiceOL.initDefaultMap(this.mapElementRef, this._view);
  }

  registryMapEvent() {
    this._map.on('click', event => {
      const resolution = this._view.getResolution();
      const pixel = event.pixel;
      const featureLikes = this._map.getFeaturesAtPixel(pixel);
      const features = featureLikes as Feature[];
      if (!features?.length) return;

      for (const feature of features) {
        // Không đánh dấu lớp Quận/huyện
        const isDistrictFeature = this._districtVectorImageLayer.getSource().hasFeature(feature);
        if (isDistrictFeature) continue;

        // Không đánh dấu lớp Phường/xã
        const isWardFeature = this._wardVectorImageLayer.getSource().hasFeature(feature);
        if (isWardFeature) continue;

        const dataId = feature.getProperties()['Id'];
        if (!dataId) continue;

        const maxResolution = this.selectionDataLayer.vectorImageLayer.getMaxResolution();
        if (resolution > maxResolution) continue;

        this.mapServiceOL.removeFeature(this._singleHighlightLayer?.getSource());
        this.mapServiceOL.addFeature(this._singleHighlightLayer?.getSource(), feature);

        this.getDataSingleHighlightFeature(dataId, this.selectionDataLayer);

        break;
      }
    });
  }

  registryBaseLayer() {
    const WMTSCapabilities = this.mapServiceOL.getWMTSCapabilities();
    this._districtTileLayer = this.mapServiceOL.initDistrictTileLayerByWMTSCapabilities(WMTSCapabilities);

    this._districtVectorImageLayer = this.mapServiceOL.initDistrictVectorImageLayer();
    this._wardVectorImageLayer = this.mapServiceOL.initWardVectorImageLayer();

    this._map.addLayer(this._districtTileLayer);
    // this._map.addLayer(this._wardTileLayer);
    this._map.addLayer(this._districtVectorImageLayer);
    this._map.addLayer(this._wardVectorImageLayer);
  }

  registryDataLayer(layer: LayerListModel) {
    const tileSource = this.mapServiceOL.initTileWMSSourceByCode(layer.codeOnDb);
    const tileLayer = this.mapServiceOL.initTileLayer(tileSource);
    const vectorSource = this.mapServiceOL.initVectorSourceByCode(layer.codeOnDb);
    const vectorImageLayer = this.mapServiceOL.initVectorImageLayer(vectorSource);
    vectorSource.once('featuresloadend', event => {
      // vectorImageLayer.setVisible(false);
      vectorImageLayer.setMaxResolution(tileLayer.getMaxResolution());
      this.getDataFromExtended(this.entCode, this.extendedCode, true);
      // const feature = event.features.find(element => element.getProperties()['Id'] === this.selectionEnterprise.id);

      // this.mapServiceOL.removeFeature(this._singleHighlightLayer?.getSource());
      // this.mapServiceOL.addFeature(this._singleHighlightLayer?.getSource(), feature);

      // this.getDataSingleHighlightFeature(this.selectionEnterprise.id, this.selectionDataLayer);
    });
    this._map.addLayer(tileLayer);
    this._map.addLayer(vectorImageLayer);
    layer.tileLayer = tileLayer;
    layer.vectorImageLayer = vectorImageLayer;
  }

  registryFunctionLayer() {
    this._singleHighlightLayer = this.mapServiceOL.initVectorLayer(new VectorSource(), StyleConstant.DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE);

    this._map.addLayer(this._singleHighlightLayer);
  }

  registryFunctionLayerEvent() {
    this._singleHighlightLayer.getSource().on('addfeature', event => {
      const feature = event.feature;
      // Hạn chế số lượng Feature tối đa của lớp singleHighlightLayer là 1
      const features = this._singleHighlightLayer.getSource().getFeatures();
      if (features?.length > 1) {
        features.forEach(element => {
          if (element === feature) return;
          this._singleHighlightLayer.getSource().removeFeature(element);
        });
      }
    });
  }

  //#endregion

  //#region Data

  getDataSingleHighlightFeature(dataId: string, layer: LayerListModel) {
    this.mapServiceOL.getFeatureOfLayerById(dataId, layer.code, layer.subCode).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        const data = result.data as ClickResultModel;
        if (data) {
          this.openPopupData();
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //#endregion

  //#region Method

  openPopupData() {
    const data = {
      dataLayer: this.selectionDataLayer,
      extendedCode: this.extendedCode,
    }
    this._popup.open(this.extendedData, data);
  }

  //#endregion

  back(){
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`)
    // this.routerService.navigate([`data-management/extended/${this.extendedCode}`], {queryParams: {page: this.returnPage, searchKey: this.returnSearch}});
  }

  closePopupData(){
    // this.mapService.removeHighlightFeature();
    this.mapServiceOL.removeFeature(this._singleHighlightLayer?.getSource());
  }

  getBaseEntByCode(code: string){
    this.extendedManagementService.getBaseEntByBusinessCode(code).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectionEnterprise = result.data;
        this.getDataLayerFromBaseEnt(this.selectionEnterprise.objClass.code, this.selectionEnterprise.objClass.subCode);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getDataLayerFromBaseEnt(code: string, subCode: string){
    this.extendedDataService.getObjClassByCodeAndSubCode(code, subCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectionDataLayer = result.data[0];
        // this.showingLayer();
        this.registryDataLayer(this.selectionDataLayer);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //#region Map Func
  loadMapData(){
    if (this.selectedFeatureLayer) this._map.remove(this.selectedFeatureLayer);
    if (this.selectionDataLayer.layerUrl) {
      this.selectedFeatureLayer = this.mapService.initFeatureLayer(this.selectionDataLayer.layerUrl);
      this._map.add(this.selectedFeatureLayer);
    }
  }

  showingLayer(){
    this.selectedLayerToQuerySpatial = [];
    this.selectedLayerToQuerySpatial.push({
      code: this.selectionDataLayer.code,
      subCode: this.selectionDataLayer.subCode,
      name: this.selectionDataLayer.name
    })
    if (this._map) this.loadMapData();
    setTimeout(() => {
      this.getDataFromExtended(this.entCode, this.extendedCode, true);
    }, 500);
  }

  getClickData(e){
    this.mapService.getDataOnMapClick(e.Id, this.selectedLayerToQuerySpatial).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ClickResultModel;
        if (data.data) {
          this.selectionEnterprise = data.data;
          this.getDataFromExtended(data.data.code, this.extendedCode, true);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getDataFromExtended(code, layerCode, showPopup: boolean){
    this.mapServiceOL.getFeatureOfLayerByCode(code, layerCode, "").subscribe(rs => {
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
          this.highlightAndZoomToEnterprise(shape, true);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  highlightAndZoomToEnterprise(shape: ShapeModel, isZoom: boolean){
    this.mapService.highlightFeatureByShape(shape);
    if (isZoom) {
      if (shape.type === "Point") this.mapService.zoomToPoint(shape, 14)
      if (shape.type === "Polygon") this.mapService.zoomToPolygon(shape, 13);
    }   
    let data = {
      dataLayer: this.selectionDataLayer,
      extendedCode: this.extendedCode,
    }
    this._popup.open(this.extendedData, data)
  }

  //#endregion
}
