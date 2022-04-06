import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { PopupDataComponent } from '../reused/popup-data/popup-data.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListModel, ClickResultModel } from '@shared/models/layerlist.model';
import { AuthService } from '@core/services/auth/auth.service';
import { environment } from '@env/environment';
import { SelectedLayersModal } from '../shared/models/map.model';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { HistoryViewerComponent } from './history-viewer/history-viewer.component';

@Component({
  selector: 'app-survey-history',
  templateUrl: './survey-history.component.html',
  styleUrls: ['./survey-history.component.scss']
})
export class SurveyHistoryComponent implements AfterViewInit {
  arcgisServerUrl: string = environment.ARCGIS_SERVER_URL;
  @ViewChild('map') mapElementRef?: ElementRef;
  @ViewChild('historyViewer') historyViewerComponent: HistoryViewerComponent;
  @ViewChild(PopupDataComponent) _popup;

  _map: any;
  _view: any;
  _currentZoom: number = 10;

  //#region data demo
  layer: FeatureLayer = null;

  listVisibleLayers: SelectedLayersModal[] = [];
  clickData: object = {};
  clickLayerName: string = "";
  //#endregion

  constructor(
    readonly mapService: MapService,
    private toast: ToastrService,
    private translate: TranslateService,
    private authService: AuthService,
    private layerListService: LayerListService) { }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  initMap() {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showBasemapToggle: true
    });
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;
  }

  //#region Popup Data
  openPopupData(layerName: string, layerCode: string, layerSubCode: string, data: any) {
    this._popup.open(layerName, data, layerCode, layerSubCode);
  }

  closePopupData() {
    this.mapService.removeHighlightFeature();
  }
  //#endregion

  //#region Click Infor

  highlightFeatureAndShowPopup(evt: any) {
    let featureId = evt.featureId;
    let layerInfor = evt.layer as LayerListModel;
    let geom = evt.geometry;
    this.mapService.highlightFeature(geom);
    this.getFeatureDataOfLayer(featureId, layerInfor)
  }

  getFeatureDataOfLayer(featureId: string, layer: LayerListModel) {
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

  openPopupDataAndHighlight(layerName: string, layerCode: string, layerSubCode: string, data: any) {
    this._popup.open(layerName, data, layerCode, layerSubCode);
    this.mapService.highlightFeatureByShape(data.shape);
  }
  //#endregion

  zoomToFeature($event) {
    let data = $event.data;
    let layer = $event.layer as LayerListModel;
    // this.getFeatureDataOfLayer(data.id.value, layer);
    this.getDetailSurveyPointByPlaceId(data.id.value, layer);
    if (data.shape) {
      let shape = data.shape.value as ShapeModel;
      if (shape.type === "Point") {
        this.mapService.zoomToPoint(shape, 17);
      } else if (shape.type === "Polygon") {
        this.mapService.zoomToPolygon(shape, 15);
      }
    } else {
      this.toast.warning(this.translate.instant("search-widget-coordinates_not_sharing"));
    }
  }  

  getDetailSurveyPointByPlaceId(placeId: string, layer: LayerListModel) {
    this.layerListService.getDetailSurveyPointByPlaceId(placeId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ClickResultModel;
          if (data) {
            this.clickData = data;
            this.clickLayerName = layer.name;
            this.openPopupDataAndHighlight(this.clickLayerName, layer.code, layer.subCode, this.clickData)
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
}
