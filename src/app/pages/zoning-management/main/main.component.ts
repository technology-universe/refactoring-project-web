import { Component, AfterViewInit, ViewChild, ElementRef, Input, ChangeDetectorRef } from '@angular/core';
import { MapService } from '../shared/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { PopupEditorComponent } from '../reused/popup-editor/popup-editor.component';
import { PopupDataComponent } from '../reused/popup-data/popup-data.component';
import { LayerListComponent } from '../widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from '../widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from '../widgets/editor-widget/editor-widget.component';
import { Basic } from '@core/lib/basic';
import { SelectedLayers } from '../shared/models/map.model';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListModel, LayerEditorModel, ClickResultModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { Polygon } from '@arcgis/core/geometry';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { ChangeTypeComponent } from '../widgets/change-type/change-type.component';
import { SearchWidgetConfig } from '../widgets/search-widget/search-widget.config';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { StageModel } from '../shared/models/stage.model';
import { PopupDataWardComponent } from '../reused/popup-data-ward/popup-data-ward.component';
import { District } from '@core/map/constants/district.const';
import { IndustrialClustersComponent } from '../industrial-clusters/industrial-clusters.component';
import { IndustrialClustersDetailService } from '../shared/services/industrial-clusters-detail.service';
import { IndustrialClustersService } from '@app/pages/zoning-management/shared/services/industrial-clusters.service';
import { IndustrialClustersModel } from '../shared/models/industrial-clusters.model';
import { MarketComponent } from '../market/market.component';
import { MallComponent } from '../mall/mall.component';
import { SupermarketComponent } from '../supermarket/supermarket.component';
import { IndustrialParkComponent } from '../industrial-park/industrial-park.component';
import { PetrolComponent } from '../petrol/petrol.component';
import { LpgComponent } from '../lpg/lpg.component';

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
  @ViewChild(PopupEditorComponent) _popupCreate;
  @ViewChild(ChangeTypeComponent) _changeType;
  @ViewChild(IndustrialClustersComponent) _industrialCluster;
  @ViewChild(IndustrialParkComponent) _industrialPark;
  @ViewChild(PopupDataWardComponent) _popupDataWard;
  @ViewChild(MarketComponent) _market;
  @ViewChild(SupermarketComponent) _supermarket;
  @ViewChild(MallComponent) _mall;
  @ViewChild(PetrolComponent) _petrol;
  @ViewChild(LpgComponent) _lpg;

  @Input() data: any;

  _map: any;
  _view: any;
  _layerId: string;
  _data: any = [];
  _layerUrl: string = "";
  _crs_BDG: any;
  _districtBasemapImage: any;
  _wardBasemapImage: any;
  _nextBasemap: string = "streets";
  _wardFeatureLayer: any;

  isShowLayerList: boolean = false;
  isShowSearchWidget: boolean = false;
  isShowEditorWidget: boolean = false;
  isShowChangeType: boolean = false;
  isShowIndustrialCluster: boolean = false;
  isShowIndustrialPark: boolean = false;
  isShowMarket: boolean = false;
  isShowSuperMarket: boolean = false;
  isShowMall: boolean = false;
  isShowLpg: boolean = false;
  isShowPetrol: boolean = false;

  selectedFeatureLayer: SelectedLayers[] = [];
  selectedLayersObjClass: LayerEditorModel[] = [];

  selectedLayerToEditor: LayerListModel;
  selectedFeatureLayerToEditor: FeatureLayer;
  addingFeatureData: any;
  addingFeatureDistWard: any;
  addingFeatureDistWardCoord: any;
  inputShapeEditor: ShapeModel;

  selectedLayerToSearchSpatial: LayerListModel;
  selectedFeatureLayerToSearchSpatial: FeatureLayer;
  searchSpatialResultData: any;

  // Click Event
  _objectId: number;
  clickLayer: SelectedLayers;
  clickAttributes: any;
  clickObjClass: LayerEditorModel;

  //#region contanst stage
  searchKey: string = "";
  searchKeyForDownload: string = "";
  selectboxTitle: string = "zoning-management-selectbox_stage";
  stageCodeValue: string = "";

  selectedSearchSpatialType: string = "";
  searchSpatialType = SearchWidgetConfig.typeOfSearchSpatial;
  allSpatialQueryResults: any = [];
  allResultIds: string[] = [];
  page: number = 1;
  isSearchAttributes: boolean = true;

  selectedStage: StageModel;
  selectedLayerFields: LayerFieldsModel[];
  showingResults: any = [];
  allResults: any = [];
  listStage: StageModel[] = [];
  //#endregion

  //#region constant industrialCluster
  listIndustrialCluster: IndustrialClustersModel[] = [];
  //#endregion

  //#region chose ward
  isHiddenPopup: boolean = false;
  //#endregion

  constructor(readonly mapService: MapService, public layerListService: LayerListService, public pubSubService: PubSubService,
    private toast: ToastrService, private translate: TranslateService, private cdRef: ChangeDetectorRef,
    private stageService: StageService, private industrialClustersService: IndustrialClustersService, private industrialClustersDetailService: IndustrialClustersDetailService) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG();
  }

  ngOnInit(): void {
    this.loadDataStage();
  }

  ngAfterViewInit(): void {
    this.initMap();
    this.cdRef.detectChanges();
    this.mapService.onClick((e) => {
      if (e.geometry) {
        let layer: FeatureLayer = e.layer;
        this.clickLayer = this.selectedFeatureLayer.filter(x => x.layer == layer)[0];
        this._objectId = e.attributes.OBJECTID;
        this.clickAttributes = e.attributes;
        if (this.clickLayer) {
          this.clickObjClass = this.selectedLayersObjClass.filter(x => x.code == this.clickLayer.code)[0];
        }

        this.getClickData_MainAPI(e.attributes);
        const shape = new ShapeModel();
        shape.type = e.geometry.type;
        if (e.geometry.type == 'polygon') {
          shape.coordinates = e.geometry.rings[0];
        } else if (e.geometry.type == 'point') {
          shape.coordinates = [];
          shape.coordinates[0] = e.geometry.longitude;
          shape.coordinates[1] = e.geometry.latitude;
        }
        this.inputShapeEditor = shape;
        this._popupCreate.inputShape = this.inputShapeEditor;
      } else {
        this._popup.close();
      }
    })

    this.loadDataStage();
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  //#region Main Func
  initMap() {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false,
      showBasemapToggle: false
    });
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
    this._wardBasemapImage = this.mapService.initWardBasemapImage();
    this._districtBasemapImage = this.mapService.initDistrictBasemapImage();
    this._wardFeatureLayer = this.mapService.initWardFeatureLayer();
  }

  getClickData_MainAPI(e) {
    try {
      this.mapService.getDataOnMapClick(this._objectId, [this.clickObjClass]).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ClickResultModel;
          if (data.data) {
            for (let layer of this._layerlist.getAllLayers()) {
              if (layer.code === data.objClass.code) {
                this.selectedLayerToEditor = layer;
              }
            }
            this._popup.open(data.objClass.name, data.data, data.objClass.code, data.objClass.subCode);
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

  // getClickData_ArcGIS(e) {
  //   try {
  //     let feature: any;
  //     const featureLayer = this.clickLayer.layer;
  //     const query = featureLayer.createQuery();
  //     query.objectIds = [e.OBJECTID];
  //     featureLayer.queryFeatures(query)
  //       .then(function (response) {
  //         feature = response.features[0];

  //         this.clickLayerName = "data.objClass.name";
  //         this._popup.open(this.clickLayerName, this.clickData, "data.objClass.code", "data.objClass.subCode");

  //       });

  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }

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
      case "changetype":
        this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        break;
      case "industrial-cluster":
        this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupCreate.close();
        this._popup.close();
        break;
      case "industrial-park":
        this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupCreate.close();
        this._popup.close();
        break;
      case "market":
        this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupCreate.close();
        this._popup.close();
        break;
      case "supermarket":
        this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupCreate.close();
        this._popup.close();
        break;
      case "mall":
        this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupCreate.close();
        this._popup.close();
        break;
      case "lpg":
        this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupCreate.close();
        this._popup.close();
        break;
      case "petrol":
        this._layerlist.close();
        this._searchWidget.close();
        this._editorWidget.close();
        this._popupCreate.close();
        this._popup.close();
        break;

      default:
        break;
    }
  }

  refreshFeatureLayer(code: string, subCode: string) {
    let featureLayer;
    for (let fl of this.selectedFeatureLayer) {
      if (!subCode && fl.code === code) featureLayer = fl.layer;
      if (subCode && fl.code === code && fl.subCode === subCode) featureLayer = fl.layer;
    }
    if (featureLayer) featureLayer.refresh();
  }
  //#endregion

  //#region Toggle Basemap
  toogleBasemap(type) {
    this._nextBasemap = type;
    if (this._nextBasemap === 'streets') this._map.basemap = 'topo-vector';
    else this._map.basemap = 'satellite';
  }
  //#endregion

  //#region Layerlist
  openLayerlist() {
    if (!this.isShowLayerList) {
      this._layerlist.open();
      this.isShowLayerList = !this.isShowLayerList;
      this.closeOtherWidgets("layerlist");
    }
    else this._layerlist.close();
  }

  closeLayerlist() {
    this.isShowLayerList = false;
  }

  toggleLayer($event, expression?) {
    let type = $event.type;
    let isVisible = $event.checked;
    if (type == "single") {
      let data = $event.data[0];
      if (isVisible) {
        this.setVisibleLayer(data, expression);
      } else {
        this.removeVisibleLayer(data)
      }
    } else if (type == "all") {
      let data = $event.data;
      this.removeAllVisibleLayer();
      if (isVisible) {
        for (let item of data) {
          this.setVisibleLayer(item);
        }
      }
    }
  }

  setVisibleLayer(data: LayerListModel, expression?) {
    let layer = this.mapService.initFeatureLayer(data.layerUrl, expression);
    if (!this.checkLayerVisible(data)) {
      this._map.add(layer);
      this.selectedFeatureLayer.push({
        layer: layer,
        id: data.id,
        code: data.code,
        subCode: data.subCode
      })
      this.selectedLayersObjClass.push({
        code: data.code,
        subCode: data.subCode,
        name: data.name
      });
    }
  }

  removeVisibleLayer(data) {
    let layer;
    for (let item of this.selectedFeatureLayer) {
      if (item.id === data.id) layer = item.layer;
    }
    if (layer) this._map.remove(layer);
    this.selectedFeatureLayer = Basic.removeObj(this.selectedFeatureLayer, data);
    this.selectedLayersObjClass = this.removeObj(this.selectedLayersObjClass, data)
  }

  removeAllVisibleLayer() {
    for (let item of this.selectedFeatureLayer) {
      this._map.remove(item.layer);
    }
    this.selectedFeatureLayer = [];
    this.selectedLayersObjClass = [];
  }

  checkLayerVisible(data) {
    let isVisible = false;
    for (let item of this.selectedFeatureLayer) {
      if (item.id === data.id) isVisible = true;
    }
    return isVisible;
  }

  removeObj(array: LayerEditorModel[], obj: LayerListModel) {
    if (obj.subCode) {
      return array.filter(item => (item.code != obj.code && item.subCode != obj.subCode));
    } else {
      return array.filter(item => item.code != obj.code);
    }
  }

  returnFeatureLayer(layerId: string) {
    for (let item of this.selectedFeatureLayer) {
      if (item.id === layerId) return item.layer;
    }
  }
  //#endregion

  //#region Search Widget
  openSearchWidget() {
    if (!this.isShowSearchWidget) {
      this._searchWidget.open();
      this.isShowSearchWidget = !this.isShowSearchWidget;
      this.closeOtherWidgets("search-widget");
    }
    else this._searchWidget.close();
  }

  closeSearchWidget() {
    this.isShowSearchWidget = false;
  }

  querySpatial($event) {
    let geometry = $event.geometry;
    this.selectedLayerToSearchSpatial = $event.layerData;
    this.selectedFeatureLayerToSearchSpatial = this.returnFeatureLayer(this.selectedLayerToSearchSpatial.id);
    this.mapService.spatialQueryFeaturelayer(this.selectedFeatureLayerToSearchSpatial, geometry, this.selectedLayerToSearchSpatial.shapeType, (rs) => {
      //return data after call api get search spatial data
      this._searchWidget.onSpatialQueryResults(rs);
    })
  }

  zoomToFeature($event) {
    let shape = $event.shape as ShapeModel;
    if (shape.type === "Point") {
      this.mapService.zoomToPoint(shape, 17);
    } else if (shape.type === "Polygon") {
      this.mapService.zoomToPolygon(shape, 15);
    }
  }
  //#endregion

  //#region Editor Widget
  openEditorWidget() {
    if (!this.isShowEditorWidget) {
      this._editorWidget.open();
      this.isShowEditorWidget = !this.isShowEditorWidget;
      this.closeOtherWidgets("editor-widget");
    }
    else this._editorWidget.close();
  }

  onSelectLayerEditor($event) {
    this.selectedLayerToEditor = $event;
    this.toggleLayer({
      type: "single",
      checked: true,
      data: [this.selectedLayerToEditor]
    })
    this.selectedFeatureLayerToEditor = this.returnFeatureLayer(this.selectedLayerToEditor.id);
    let shapeType = this.selectedLayerToEditor.shapeType;
    if (shapeType == "Point") {
      this.mapService.drawPoint((coord, geometry) => {
        this.addingFeatureData = coord;
        this.mapService.spatialQueryGetWardDistrict(geometry, (e) => {
          this.addingFeatureDistWard = e;
          let result = {
            distWard: this.addingFeatureDistWard,
            coord: this.addingFeatureData
          }
          this._editorWidget.onAddingFeature(result);
        })
        // this._editorWidget.onAddingFeature(this.addingFeatureData);
      })
    }
    if (shapeType == "Polygon") {
      this.mapService.drawPolygon("click", (coord, geometry) => {
        this.addingFeatureData = [coord];
        this.addingFeatureDistWard = {
          district: {
            name: "",
            code: "",
            type: ""
          },
          ward: {
            name: "",
            code: ""
          }
        }
        let result = {
          distWard: this.addingFeatureDistWard,
          coord: this.addingFeatureData
        }
        this._editorWidget.onAddingFeature(this.addingFeatureData);
      })
    }
  }

  onActionEditor($event) {
    if ($event.type == "submit") {
      this.openPopupCreate(this.selectedLayerToEditor);
    }
    if ($event.type == "refresh") {
      this.mapService.resetDraw();
      this.onSelectLayerEditor(this.selectedLayerToEditor);
    }
    if ($event.type == "cancel") {
      this.mapService.resetDraw();
    }
  }

  onSubmitPopupEditor($event) {
  }

  closeEditorWidget() {
    this.isShowEditorWidget = false;
    this.mapService.resetDraw();
  }

  closePopupEditor($event) {

  }

  // addFeature_old(data: object) {
  //   this.mapService.resetDraw();
  //   let obj = {}; obj['shape'] = {
  //     type: this.selectedLayerToEditor.shapeType,
  //     coordinates: this.addingFeatureData
  //   }
  //   for (const [key, value] of Object.entries(data)) {
  //     obj[key] = value.value;
  //   }
  //   try {
  //     this.mapService.addFeatureToLayer(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode, obj).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayerToEditor.name);
  //         // reload featurelayer
  //         this.selectedFeatureLayerToEditor.refresh();
  //         // remove draw obj
  //         this._popupCreate.close();
  //         this.mapService.removeDrawObj();
  //         // publish add success to Editor Widget
  //         this.publishAddingSuccess();
  //       } else {
  //         this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }

  // addFeature(data) {
  //   try {
  //     const attributes = {};
  //     //attributes["Id"] = this.guid();
  //     attributes["Name"] = data.Name.value;
  //     attributes["Code"] = data.Code.value;
  //     attributes["Address"] = data.Address.value;

  //     let geometry;
  //     if (this.selectedLayerToEditor.shapeType == 'Polygon') {
  //       geometry = new Polygon({
  //         hasZ: false,
  //         hasM: false,
  //         rings: this.addingFeatureData,
  //         spatialReference: this.mapService.spatialReferenceVn2000BDG()
  //       });
  //     } else if (this.selectedLayerToEditor.shapeType == 'Point') {
  //       geometry = new Point({
  //         hasZ: false,
  //         hasM: false,
  //         x: this.addingFeatureData[0],
  //         y: this.addingFeatureData[1],
  //         spatialReference: this.mapService.spatialReferenceVn2000BDG()
  //       });
  //     }

  //     const addFeature = new Graphic({
  //       geometry: geometry,
  //       attributes: attributes
  //     });

  //     const addData = { addFeatures: [addFeature] };

  //     this.selectedFeatureLayerToEditor.applyEdits(addData).then((result) => {
  //       this.toast.success(this.translate.instant("editor-widget-create_success"));
  //       this._popupCreate.close();
  //       this._editorWidget.close();

  //       this.selectedFeatureLayerToEditor.refresh();
  //       this._editorWidget.refreshAdd();

  //       this.isShowEditorWidget = false;
  //       this.mapService.resetDraw();
  //     }).catch((error) => {
  //       this.toast.error(error.statusText);
  //     })

  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }
  //ok
  // addFeature(data: object){
  //   let obj = this.dataProcessingForActionObj(data);
  //   // let obj = data;
  //   //create shape
  //   obj['shape'] = {
  //     type: this.selectedLayerToEditor.shapeType,
  //     coordinates: this.addingFeatureData
  //   }
  //   //create dist/ward
  //   if (this.selectedLayerToEditor.shapeType === "Point"){
  //     obj['district'] = {
  //       code: this.addingFeatureDistWard.district.code,
  //     }
  //     obj['ward'] = {
  //       code: this.addingFeatureDistWard.ward.code,
  //     }
  //   }
  //   try {
  //     this.mapService.addFeatureToLayer(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode, obj).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayerToEditor.name);
  //         // publish add success to Editor Widget
  //         this.publishAddingSuccess(); 
  //       } else {
  //         this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(this.translate.instant("global_system_error"));
  //     })
  //   } catch (error) {
  //     this.toast.error(this.translate.instant("global_system_error"));
  //   }
  // }
  addFeature(data: object) {
    let obj = this.dataProcessingForActionObj(data);
    // let obj = data;
    //create shape
    obj['shape'] = {
      type: this.selectedLayerToEditor.shapeType,
      coordinates: this.addingFeatureData
    }
    //create dist/ward
    if (this.selectedLayerToEditor.shapeType === "Point") {
      obj['district'] = {
        code: this.addingFeatureDistWard.district.code,
      }
      obj['ward'] = {
        code: this.addingFeatureDistWard.ward.code,
      }
    }
    try {
      this.industrialClustersDetailService.create(obj).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayerToEditor.name);
          // publish add success to Editor Widget
          this.publishAddingSuccess();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(this.translate.instant("global_system_error"));
      })
    } catch (error) {
      this.toast.error(this.translate.instant("global_system_error"));
    }
  }

  dataProcessingForActionObj(data) {
    let obj = {}
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any
      if (_value.type == "ObjType" && _value.componentUi == "Combobox(SingleChoice)") {
        if (_value.value) {
          obj[key] = {
            code: _value.value
          }
        } else {
          obj[key] = null
        }
      } else if (_value.type == "ArrayObjType" && _value.componentUi == "Combobox(MultiChoice)") {
        if (_value.value) {
          let stringArr = _value.value as string[];
          let arr = [];
          for (let i of stringArr) {
            arr.push({
              code: i
            })
          }
          obj[key] = arr;
        } else {
          obj[key] = null
        }
      } else {
        obj[key] = _value.value;
      }
      //edit coordinates/district/ward
      if (key === "district" || key === "shape") {
        obj["district"] = {
          code: _value.code
        };
      }
      if (key === "ward") {
        obj["ward"] = {
          code: _value.code
        };
      }
      if (key === "shape") {
        obj["shape"] = _value;
      }
    }
    return obj;
  }

  // addFeature_MainAPI(data) {
  //   try {

  //     let shape = (this.mapService.highlightLayer.geometry as Polygon);

  //     const reqObjectData = {
  //       "code": data.Code.value,
  //       "name": data.Name.value,
  //       "address": data.Address.value,
  //       "shape": {
  //         type: shape.type,
  //         coordinates: shape.rings
  //       }
  //     }

  //     this.industrialClustersService.create(reqObjectData).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(this.translate.instant("create-success"));

  //       } else {
  //         this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }

  publishAddingSuccess() {
    this._editorWidget.onAddingSuccess();
  }
  //#endregion

  //#region Popup Create
  openPopupCreate(layer: LayerListModel) {
    let layerEditor = {
      name: layer.name,
      code: layer.code,
      subCode: layer.subCode
    } as LayerEditorModel;
    this._popupCreate.open(layerEditor);
  }

  closePopupCreate($event) {

  }

  onSubmitPopupCreate($event) {
    if (this._objectId)
      this.updateFeature($event);
    else
      this.addFeature($event);
  }

  updateFeature(data) {
    try {
      const featureLayer = this.clickLayer.layer;
      const query = featureLayer.createQuery();
      query.objectIds = [this._objectId];
      featureLayer.queryFeatures(query)
        .then((response) => {
          let feature = response.features[0];

          feature.attributes.Name = data.Name.value;
          feature.attributes.Code = data.Code.value;
          feature.attributes.Address = data.Address.value;
          feature.attributes.AreaIndLand = (data.AreaIndLand === undefined ? undefined : data.AreaIndLand.value);
          feature.attributes.AreaIndLandComplInfra = (data.AreaIndLand === undefined ? undefined : data.AreaIndLandComplInfra.value);
          feature.attributes.AreaLandAttractInvest = (data.AreaLandAttractInvest === undefined ? undefined : data.AreaLandAttractInvest.value);
          feature.attributes.AreaLandLeased = (data.AreaLandLeased === undefined ? undefined : data.AreaLandLeased.value);
          feature.attributes.AreaMap = (data.AreaMap === undefined ? undefined : data.AreaMap.value);
          feature.attributes.ConnectionPort = (data.ConnectionPort === undefined ? undefined : data.ConnectionPort.value);
          // //feature.attributes.CreatedAt = data.CreatedAt.value;
          //feature.attributes.EstablishYear = (data.EstablishYear === undefined ? undefined : data.EstablishYear.value);
          feature.attributes.Functions = (data.Functions === undefined ? undefined : data.Functions.value);
          feature.attributes.Geolocation = (data.Geolocation === undefined ? undefined : data.Geolocation.value);
          feature.attributes.HumanResources = (data.HumanResources === undefined ? undefined : data.HumanResources.value);
          feature.attributes.InvestAttractSectors = (data.InvestAttractSectors === undefined ? undefined : data.InvestAttractSectors.value);
          feature.attributes.Investor = (data.Investor === undefined ? undefined : data.Investor.value);
          //feature.attributes.LandRentPrice = (data.LandRentPrice === undefined ? undefined : data.LandRentPrice.value);
          // //feature.attributes.Status = data.Status.value;
          // //feature.attributes.StatusUpdAt = data.StatusUpdAt.value;
          feature.attributes.TotalAreaLand = (data.TotalAreaLand === undefined ? undefined : data.TotalAreaLand.value);
          // //feature.attributes.UpdatedAt = data.UpdatedAt.value;

          feature.geometry = (this.mapService.highlightLayer.geometry as Polygon);

          const edits = { updateFeatures: [feature] };
          featureLayer.applyEdits(edits).then((editsResult) => {
            this.toast.success(this.translate.instant("update-success"));

            featureLayer.refresh();
          }).catch((error) => {
            this.toast.error(error.statusText);
          })

        });

    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion


  //#region Popup Data
  closePopupData() {
    this.mapService.removeHighlightFeature();
  }

  deleteFeature($event) {

    const featureLayer = this.clickLayer.layer;
    const query = featureLayer.createQuery();
    query.objectIds = [this._objectId];
    featureLayer.queryFeatures(query)
      .then((response) => {
        let feature = response.features[0];
        const deleteData = { deleteFeatures: [feature] };

        this.clickLayer.layer.applyEdits(deleteData).then((result) => {
          this.toast.success(this.translate.instant("delete-success"));
        }).catch((error) => {
          this.toast.error(error.statusText);
        })

      });
  }

  openPopupUpdateFeature($event) {
    let layer = $event.layer as LayerEditorModel;
    let data = $event.data;
    this._popupCreate.open(layer, data);
    this._popupCreate.inputShape = this.inputShapeEditor;
    this._popup.close();
  }
  //#endregion

  guid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0,
        v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  //#region change type
  openZoningForm() {
    if (this._layerlist.getSelectedLayers().length === 1) {
      switch (this.selectedFeatureLayer[0].code) {
        case "ITPIndustrialClusterDetail":
          this.openIndustrialCluster();
          this.closeOtherWidgets("industrial-cluster");
          break;
        case "ITPIndustrialParksDetail":
          this.openIndustrialPark();
          this.closeOtherWidgets("industrial-park");
          break;
        case "ITPMarketDetail":
          this.openMarket();
          this.closeOtherWidgets("market");
          break;
        case "ITPSupermarketDetail":
          this.openSuperMarket();
          this.closeOtherWidgets("supermarket");
          break;
        case "ITPMallDetail":
          this.openMall();
          this.closeOtherWidgets("mall");
          break;
        case "ITPPetrolDetail":
          this.openPetrol();
          this.closeOtherWidgets("petrol");
          break;
        case "ITPLpgDetail":
          this.openLpg();
          this.closeOtherWidgets("lpg");
          break;


        default:
          break;
      }
    } else {
      this.toast.warning(this.translate.instant("zoning-management-chose-many-layer"));
    }
  }

  closeZonningForm() {
    this.isShowChangeType = false;
  }
  //#endregion

  //#region industrial cluster
  openIndustrialCluster() {
    if (!this.isShowIndustrialCluster) {
      this._industrialCluster.open();
      this.isShowIndustrialCluster = !this.isShowIndustrialCluster;
      this.closeOtherWidgets("industrial-cluster");
    }
    else this._industrialCluster.close();
  }

  closeIndustrialCluster() {
    this.isShowIndustrialCluster = false;
  }

  choseLocation($event) {
    this._popupDataWard.open($event.widget);
  }

  closePopupWard() {
    this._industrialCluster.unHide();
    this.mapService.resetDraw();
  }
  onSelectLocation() {
    this.mapService.drawPoint((coord, geometry) => {
      this.addingFeatureDistWardCoord = coord;
      this.mapService.spatialQueryGetWardDistrict(geometry, (e) => {
        this.addingFeatureDistWard = e;
        this._popupDataWard.onAddingFeature(this.addingFeatureDistWardCoord, this.addingFeatureDistWard);
      });
    });
  }

  onActionDataWard($event) {
    if ($event.type === "submit") {
      this.removeAllVisibleLayer();
      this.mapService.resetDraw();
      this._popupDataWard.close(); // 11111
      switch ($event.widget) {
        case "industrial-cluster":
          this.industrialClustersDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
          // this.industrialClustersDetailService.districtCode = this.addingFeatureDistWard.ward.code;
          // this.industrialClustersDetailService.wardCode = this.addingFeatureDistWard.district.code;
          this.industrialClustersDetailService.distWard = this.addingFeatureDistWard;
          console.log(this.addingFeatureDistWard);
          console.log(this._industrialCluster._industrialClusterCreate._industrialClusterDetailComponent.IndustrialClusterDetailCreateComponent);
          this._industrialCluster.unHide();
          break;
        case "industrial-park":
          this._industrialPark.unHide();
          break;
        case "market":
          this._market.unHide();
          break;
        case "supermarket":
          this._supermarket.unHide();
          break;
        case "mall":
          this._mall.unHide();
          break;
        case "lpg":
          this._lpg.unHide();
          break;
        case "petrol":
          this._petrol.unHide();
          break;
        default:
          break;
      }
    } else if ($event.type === "changeWard") {
      let query = this._wardFeatureLayer.createQuery();
      query.returnGeometry = true;
      query.outFields = ["*"];
      query.where = "Code = " + $event.ward;
      this._wardFeatureLayer.queryFeatures(query).then(function (response) {
        if (response.features.length > 0) {
          let returnData = response.features[0].attributes;
          const shape = new ShapeModel();
          shape.type = response.features[0].geometry.type;
          if (response.features[0].geometry.type == 'polygon') {
            shape.coordinates = response.features[0].geometry.rings[0];
          } else if (response.features[0].geometry.type == 'point') {
            shape.coordinates = [];
            shape.coordinates[0] = response.features[0].geometry.longitude;
            shape.coordinates[1] = response.features[0].geometry.latitude;
          }
          this.mapService.zoomToPolygon(shape, 13);
          this.mapService.highlightFeature(response.features[0].geometry);
          let district;

          for (let dis of District) {
            if (dis.code === returnData.DistrictCode) district = dis;
          }
          let cbResult = {
            district: district,
            ward: {
              name: returnData.Name,
              code: returnData.Code
            }
          }

        } else {
          let cbResult = {
            district: {
              name: "",
              code: "",
              type: ""
            },
            ward: {
              name: "",
              code: ""
            }
          }
        }
      }.bind(this));
    } else if ($event.type === "changeDistrict") {
      let query = this._wardFeatureLayer.createQuery();
      query.returnGeometry = true;
      query.outFields = ["*"];
      query.where = "DistrictCode = " + $event.district;
      this._wardFeatureLayer.queryFeatures(query).then(function (response) {
        if (response.features.length > 0) {
          const shape = new ShapeModel();
          shape.type = response.features[0].geometry.type;
          if (response.features[0].geometry.type == 'polygon') {
            shape.coordinates = response.features[0].geometry.rings[0];
          } else if (response.features[0].geometry.type == 'point') {
            shape.coordinates = [];
            shape.coordinates[0] = response.features[0].geometry.longitude;
            shape.coordinates[1] = response.features[0].geometry.latitude;
          }
          this.mapService.zoomToPolygon(shape, 11);
        }
      }.bind(this));
    }

  }
  //#endregion

  //#region stage
  loadDataStage() {
    try {
      this.stageService.getList('', '', '').subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listStage = result.data;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onSelectStage(typeOfSearch, $event) {
    if (typeOfSearch === SearchWidgetConfig.typeOfSearch.attributes) this.isSearchAttributes = true;
    else this.isSearchAttributes = false;
    this.selectedStage = $event.data as StageModel;
    this.getPlanningLayerByStage(this.selectedStage);
    this.stageCodeValue = $event.data.code
  }

  getPlanningLayerByStage(stage: StageModel) {
    for (let layer of this._layerlist.getAllLayers()) {
      switch (layer.code) {
        case "ITPIndustrialClusterDetail":
          this.loadDataIndustrialClusters(stage, layer);
          break;

        default:
          break;
      }
    }
  }

  clearAttributesSearch() {
    this.searchKey = "";
    this.searchKeyForDownload = "";
    this.showingResults = [];
    this.allResults = [];
  }

  clearSpatialSearch() {
    this.selectedSearchSpatialType = "";
    this.allSpatialQueryResults = [];
    this.mapService.clearSpatialQueryResults();
    this.mapService.clearDraw();
  }
  //#endregion

  //#region IndustrialClusters
  loadDataIndustrialClusters(stage?: StageModel, layer?,) {
    try {
      this.industrialClustersService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (stage) {
            this.listIndustrialCluster = result.data.filter(item => item.stageCode === stage.code)
          }
          else this.listIndustrialCluster = result.data;
          const objSelectFeature = {
            type: "single",
            data: [layer],
            checked: true
          }
          this.removeVisibleLayer(objSelectFeature.data[0]);
          if (this.listIndustrialCluster.length > 0) {
            this.toggleLayer(objSelectFeature, 'IndustrialClustersCode = ' + this.listIndustrialCluster[0].code);
          } else {
            this.toast.warning(this.translate.instant("zoning-management-feature-not-found"));
          }
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion

  //#region industrial cluster
  openMarket() {
    if (!this.isShowMarket) {
      this._market.open();
      this.isShowMarket = !this.isShowMarket;
      this.closeOtherWidgets("market");
    }
    else this._market.close();
  }

  closeMarket() {
    this.isShowMarket = false;
  }

  openSuperMarket() {
    if (!this.isShowSuperMarket) {
      this._supermarket.open();
      this.isShowSuperMarket = !this.isShowSuperMarket;
      this.closeOtherWidgets("supermarket");
    }
    else this._supermarket.close();
  }

  closeSuperMarket() {
    this.isShowSuperMarket = false;
  }

  openMall() {
    if (!this.isShowMall) {
      this._mall.open();
      this.isShowMall = !this.isShowMall;
      this.closeOtherWidgets("mall");
    }
    else this._mall.close();
  }

  closeMall() {
    this.isShowMall = false;
  }

  openIndustrialPark() {
    if (!this.isShowIndustrialPark) {
      this._industrialPark.open();
      this.isShowIndustrialPark = !this.isShowIndustrialPark;
      this.closeOtherWidgets("industrial-park");
    }
    else this._industrialPark.close();
  }

  closeIndustrialPark() {
    this.isShowIndustrialPark = false;
  }
  // closePopupWard() {
  //   this._market.unHide();

  // }

  // onActionDataWard($event) {
  //   if ($event.type === "submit") {
  //     this.industrialClustersDetailService.districtWardCoord = this.addingFeatureDistWardCoord;
  //     this.mapService.resetDraw();
  //     this._market.unHide();
  //     this._popupDataWard.close();
  //   } else if ($event.type === "changeWard") {
  //     let query = this._wardFeatureLayer.createQuery();
  //     query.returnGeometry = true;
  //     query.outFields = ["*"];
  //     query.where = "Code = " + $event.ward;
  //     this._wardFeatureLayer.queryFeatures(query).then(function (response) {
  //       if (response.features.length > 0) {
  //         let returnData = response.features[0].attributes;
  //         const shape = new ShapeModel();
  //         shape.type = response.features[0].geometry.type;
  //         if (response.features[0].geometry.type == 'polygon') {
  //           shape.coordinates = response.features[0].geometry.rings[0];
  //         } else if (response.features[0].geometry.type == 'point') {
  //           shape.coordinates = [];
  //           shape.coordinates[0] = response.features[0].geometry.longitude;
  //           shape.coordinates[1] = response.features[0].geometry.latitude;
  //         }
  //         this.mapService.zoomToPolygon(shape, 13);
  //         this.mapService.highlightFeature(response.features[0].geometry);
  //         let district;

  //         for (let dis of District) {
  //           if (dis.code === returnData.DistrictCode) district = dis;
  //         }
  //         let cbResult = {
  //           district: district,
  //           ward: {
  //             name: returnData.Name,
  //             code: returnData.Code
  //           }
  //         }

  //       } else {
  //         let cbResult = {
  //           district: {
  //             name: "",
  //             code: "",
  //             type: ""
  //           },
  //           ward: {
  //             name: "",
  //             code: ""
  //           }
  //         }
  //       }
  //     }.bind(this));
  //   } else if ($event.type === "changeDistrict") {
  //     let query = this._wardFeatureLayer.createQuery();
  //     query.returnGeometry = true;
  //     query.outFields = ["*"];
  //     query.where = "DistrictCode = " + $event.district;
  //     this._wardFeatureLayer.queryFeatures(query).then(function (response) {
  //       if (response.features.length > 0) {
  //         const shape = new ShapeModel();
  //         shape.type = response.features[0].geometry.type;
  //         if (response.features[0].geometry.type == 'polygon') {
  //           shape.coordinates = response.features[0].geometry.rings[0];
  //         } else if (response.features[0].geometry.type == 'point') {
  //           shape.coordinates = [];
  //           shape.coordinates[0] = response.features[0].geometry.longitude;
  //           shape.coordinates[1] = response.features[0].geometry.latitude;
  //         }
  //         this.mapService.zoomToPolygon(shape, 11);
  //       }
  //     }.bind(this));
  //   }

  // }
  //#endregion

  //#region lpg
  openLpg() {
    if (!this.isShowLpg) {
      this._lpg.open();
      this.isShowLpg = !this.isShowLpg;
      this.closeOtherWidgets("plg");
    }
    else this._lpg.close();
  }

  closeLpg() {
    this.isShowLpg = false;
  }
  //#endregion lpg

  //#region petrol
  openPetrol() {
    if (!this.isShowPetrol) {
      this._petrol.open();
      this.isShowPetrol = !this.isShowPetrol;
      this.closeOtherWidgets("_petrol");
    }
    else this._petrol.close();
  }

  closePetrol() {
    this.isShowPetrol = false;
  }
  //#endregion



}
