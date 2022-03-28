import { Component, AfterViewInit, ViewChild, ElementRef, Input } from '@angular/core';
import { MapService } from '@core/map/services/map.service';
import { environment } from '@env/environment';

@Component({
  selector: 'app-survey-history',
  templateUrl: './survey-history.component.html',
  styleUrls: ['./survey-history.component.scss']
})
export class SurveyHistoryComponent implements AfterViewInit {
  arcgisServerUrl: string = environment.ARCGIS_SERVER_URL;
  @ViewChild('map') mapElementRef?: ElementRef;

  _map: any;
  _view: any;
  _currentZoom: number = 10;

  constructor(private mapService: MapService) { }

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

}
