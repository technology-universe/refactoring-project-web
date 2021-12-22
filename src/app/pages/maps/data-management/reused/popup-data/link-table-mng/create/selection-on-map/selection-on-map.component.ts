import { Component, AfterViewInit, ViewChild, ElementRef, Input, Output, EventEmitter } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import { LayerListModel, LayerEditorModel, ClickResultModel, ChildTableModel } from '@shared/models/layerlist.model';

@Component({
  selector: 'selection-on-map',
  templateUrl: './selection-on-map.component.html',
  styleUrls: ['./selection-on-map.component.scss']
})
export class SelectionOnMapComponent implements AfterViewInit {
  @Input() shape: ShapeModel;
  @Input() linkData: ChildTableModel;
  @Input() isDetail: boolean;
  @Output() onMapClicked = new EventEmitter<ShapeModel>();
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;

  _map: any;
  _view: any;


  childLayer: LayerListModel = new LayerListModel;

  constructor(private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, readonly mapService: MapService, public layerListService:LayerListService) {
      if (typeof this.isDetail != "boolean") this.isDetail = false;
    }

  ngAfterViewInit(): void {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false,
      showBasemapToggle: false
    });
    this.mapService.addAllMapWidgets();
    // this.mapService.initDistrictBasemapImage();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;

    if (!this.isDetail) {
      this.mapService.onClickGetCoord(coord => {
        let shape = {
          type: "Point",
          coordinates: coord
        } as ShapeModel;
        this.mapService.addPointMarker(shape);
        let geom = this.mapService.getGeometryFromCoordinates(coord);
        this.mapService.spatialQueryGetWardDistrict(geom, (e) => {
          let returnData = {
            shape: shape, ...e
          }
          this.onMapClicked.emit(returnData);
        })
      });
    }
  
    this.getCurrentObjClass(this.linkData.code, this.linkData.subCode);
  }

  ngOnDestroy(): void {
    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
    }
  }

  getCurrentObjClass(layerCode, layerSubCode) {
    try {
      this.layerListService.getObjClassByCodeAndSubCode(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as LayerListModel[];
          for (let oc of data) {
            if (oc.code.toLowerCase() === layerCode.toLowerCase()) {
              this.childLayer = oc;
              break;
            }
          }
          if (this.shape.coordinates) {
            this.mapService.addPointMarker(this.shape);
            this.mapService.zoomToPoint(this.shape, 12)
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

}
