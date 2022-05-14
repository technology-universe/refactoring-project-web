import { Component, AfterViewInit, ViewChild, ElementRef, Input, Output, EventEmitter } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { AgriIndFacilityModel } from '@app/pages/maps/extended/shared/models/extended-data.model';
import Graphic from '@arcgis/core/Graphic';
import { ShapeModel } from '@app/shared/models/global.model';

@Component({
  selector: 'agri-ind-facility-maps-integrated',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapComponent implements AfterViewInit {
  @ViewChild('map', { static: false })
  mapElementRef?: ElementRef;
  @Input() cachedData: AgriIndFacilityModel;
  @Input() isEditCoord: boolean;
  @Output() onClick = new EventEmitter();

  _map: any;
  _view: any;
  _crs_BDG: any;
  _graphic: Graphic;

  constructor(
    readonly mapService: MapService,
    public authService: AuthService,
    public layerListService: LayerListService,
    public translate: TranslateService,
  ) {
    this._crs_BDG = this.mapService.spatialReferenceVn2000BDG();
  }

  ngOnInit(): void {
  }

  ngOnChanges(): void {
    if (this.mapService._drawTool) {
      this.mapService._drawTool.destroy();
      this.mapService._drawTool = null;
    }
    
    if (this.isEditCoord) {
      this.onSelectLayerEditor();
    }
    
    this.createPointGraphic(this.cachedData?.shape?.coordinates);
  }

  ngAfterViewInit(): void {
    this.mapService.initDefaultMap(this.mapElementRef, {
      showZoom: false
    });
    this.mapService.initDistrictBasemapImage();
    this.mapService.addAllMapWidgets();
    this._map = this.mapService.map;
    this._view = this.mapService.mapView;

    this.onSelectLayerEditor();

    this.createPointGraphic(this.cachedData?.shape?.coordinates);
  }

  ngOnDestroy(): void {
    if (this.mapService._drawTool) {
      this.mapService._drawTool.destroy();
      this.mapService._drawTool = null;
    }

    if (this.mapService.mapView) {
      this.mapService.mapView.destroy();
      this.mapService.mapView = null;
    }

    if (this.mapService.map) {
      this.mapService.map.destroy();
      this.mapService.map = null;
    }
  }

  onSelectLayerEditor() {
    this.mapService.drawPoint((coord, geometry) => {
      this.mapService.spatialQueryGetWardDistrict(geometry, (e) => {
        const shape = new ShapeModel();
        shape.type = "point";
        shape.coordinates = coord;

        this.cachedData["shape"] = shape;
        this.cachedData["district"] = e.district;
        this.cachedData["ward"] = e.ward;
        this.cachedData["geometry"] = geometry;
        this.onClick.emit(this.cachedData);
      })
    })
  }

  createPointGraphic(coordinates): any {
    if (!coordinates) return;

    this._view.graphics.removeAll();
    const point = {
      type: 'point',
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this._crs_BDG
    };
    const symb = {
      type: "simple-marker",
      style: 'circle',
      color: 'red',
      size: '16px',
    }

    this._graphic = new Graphic({
      geometry: point,
      symbol: symb
    });
    this._view.graphics.add(this._graphic);
    return this._graphic.geometry
  }
}