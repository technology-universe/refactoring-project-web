import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Input,
} from "@angular/core";
import { MapService } from "@core/map/services/map.service";
import { LayerListService } from "@core/services/layerlist/layerlist.service";
import { ApiReturnModel, ShapeModel } from "@shared/models/global.model";
import {
  LayerEditorModel,
  ClickResultModel,
  LayerListModel,
} from "@shared/models/layerlist.model";
import { ToastrService } from "ngx-toastr";
import MapImageLayer from "@arcgis/core/layers/MapImageLayer";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import { AuthService } from "@app/core/services/auth/auth.service";
import { TranslateService } from "@ngx-translate/core";
import { ActivatedRoute } from "@angular/router";
import { ObjClassModel } from "@app/shared/models/main.model";
import { SurveyPlanService } from "../../../shared/services/survey-plan.service";
import { SurveyPlanModel } from "../../../shared/models/survey-plan.model";
import { PopupDataSurveyComponent } from "./popup-data/popup-data.component";
import { surveyActiveTab } from "@app/pages/field-survey/shared/enums/feature-status.enum";
import { SelectionWidgetComponent } from "./selection-widget/selection-widget.component";

@Component({
  selector: "survey-plan-maps",
  templateUrl: "./map.component.html",
  styleUrls: ["./map.component.scss"],
})
export class MapComponent implements AfterViewInit {
  @ViewChild("map", { static: false })
  mapElementRef?: ElementRef;
  @ViewChild(SelectionWidgetComponent) _selectionWidget;
  @ViewChild(PopupDataSurveyComponent) _popup;
  @Input() data: any;

  _map: any;
  _view: any;
  _layerCode: string;
  _data: any = [];
  _layerUrl: string = "";
  _layerId: string = "";
  _crs_BDG: any;
  _basemapImage: MapImageLayer;

  selectedFeatureLayer: FeatureLayer;
  selectedLayersObjClass: LayerEditorModel[] = [];
  clickData: object = {};
  clickLayerName: string = "";

  //survey
  surveyId: string = "";
  selectedSurvey: SurveyPlanModel = new SurveyPlanModel();
  selectedLayer: ObjClassModel = new ObjClassModel();

  constructor(
    public authService: AuthService,
    readonly mapService: MapService,
    public layerListService: LayerListService,
    private toast: ToastrService,
    public translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private planService: SurveyPlanService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.surveyId = params.id;
    });
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG();
  }

  ngOnInit(): void { }

  ngAfterViewInit(): void {
    this.loadData(this.surveyId);

    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false,
    });
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;

    this.mapService.onClick((e) => {
      if (e) {
        this.getClickData(e);
      } else {
        this._popup.close();
      }
    });
  }

  loadData(id: string) {
    this.planService.readSurvey(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedSurvey = result.data;
          this.selectedLayer = this.selectedSurvey.objClass;
          this.loadMapData();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getClickData(e) {
    this.mapService
      .getDataOnMapClick(e.Id, this.selectedLayersObjClass)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ClickResultModel;
            if (data.data) {
              this.clickData = data.data;
              this.clickLayerName = data.objClass.name;
              this._popup.open(
                this.clickLayerName,
                this.clickData,
                data.objClass.code,
                data.objClass.subCode
              );
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  loadMapData() {
    if (this.selectedFeatureLayer)
      this._map.remove(this.selectedFeatureLayer);
    // this._popup.close();
    if (this.selectedLayer.layerUrl) {
      this.selectedFeatureLayer = this.mapService.initFeatureLayer(
        this.selectedLayer.layerUrl
      );
      this._map.add(this.selectedFeatureLayer);
      //zoom to layer
      // let query = this.selectedFeatureLayer.createQuery();
      // query.where = "1=1";
      // query.outSpatialReference = this._view.spatialReference;
      // this.selectedFeatureLayer.queryFeatures(query).then(function(response){
      //   this._view.goTo(response.features, {
      //     zoom: 13
      //   }).then(() => {
      //     let zoom = this._view.zoom;
      //     if (zoom < 13) this._view.zoom = 13
      //   });
      // }.bind(this));
    }
  }

  closePopupData() {
    this.mapService.removeHighlightFeature();
  }

  onSelectionWidgetRowClick($event: any) {
    let data = $event.data;
    let layer = $event.layer as LayerListModel;
    let activeTab = $event.activeTab;
    if (activeTab === surveyActiveTab.CURRENT_DATA) {
      this.getFeatureDataOfLayer(data.id.value, layer);
    } else {
      this.getSurveyPlaceData(data.id.value, layer);
    }
    if (data.shape) {
      let shape = data.shape.value as ShapeModel;
      if (shape.type === "Point"){
        this.mapService.zoomToPoint(shape, 17);
      } else if (shape.type === "Polygon") {
        this.mapService.zoomToPolygon(shape, 15);
      }
    } else {
      this.toast.warning(this.translate.instant("search-widget-coordinates_not_sharing"));
    }
  }

  getSurveyPlaceData(id: string, layer: LayerListModel) {
    this.planService.getSurveyPlaceById(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ClickResultModel;
        if (data) {
          this.clickData = data;
          this.clickLayerName = layer.name;
          this.openPopupDataAndHighlight(this.clickLayerName, layer.code, layer.subCode, this.clickData)
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getFeatureDataOfLayer(featureId: string, layer: LayerListModel){
    this.mapService.getFeatureOfLayerById(featureId, layer.code, layer.subCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ClickResultModel;
        if (data) {
          this.clickData = data;
          this.clickLayerName = layer.name;
          this.openPopupDataAndHighlight(this.clickLayerName, layer.code, layer.subCode, this.clickData)
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  openPopupDataAndHighlight(
    layerName: string,
    layerCode: string,
    layerSubCode: string,
    data: any
  ) {
    data["survey"] = this.selectedSurvey;
    this._popup.open(layerName, data, layerCode, layerSubCode);
    this.mapService.highlightFeatureByShape(data.shape);
  }

  onReloadAfterSubmitPopup($event) {
    let tabId = $event.value;
    if (tabId === surveyActiveTab.SURVEY_DATA) {
      this._selectionWidget.selectSurveyDataTab();
    }
    this._popup.close();
  }

  onChangeTabTable($event) {
    this._popup.close();
  }
}
