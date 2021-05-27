import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';
import esriConfig from '@arcgis/core/config.js';

@Component({
  selector: 'data-sharing-maps',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapComponent implements OnInit {
  // @ViewChild('map') mapView;
  @ViewChild('map', { static: true }) private mapView: ElementRef;
  _view: any;
  _map: any;
  _loaded: boolean = false;
  basemap: string = "satellite"; //topo, satellite, dark-gray, national-geographic, osm
  center: number[] = [106.66900634765626, 11.168971058888856]; // [lon, lat]
  zoom: number = 10;

  constructor() { 
    esriConfig.assetsPath = "../assets";
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this._view) {
      this._view.destroy();
    }
  }

  initMap() {
    const container = this.mapView.nativeElement;

    this._map = new Map({
      basemap: this.basemap
    });

    this._view = new MapView({
      container,
      map: this._map,
      center: this.center,
      zoom: this.zoom
    });

    this._view.ui._removeComponents(["zoom"]);
    console.log(this._view);

    // this.view.on("click", function(event){
    //   console.log(event.mapPoint.latitude, event.mapPoint.longitude)
    //   const action = draw.create("polyline");
    // });
  }

}
