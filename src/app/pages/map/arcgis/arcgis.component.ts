import { Component, OnInit, ViewChild, ElementRef, NgZone, OnDestroy } from '@angular/core';
import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';
import esriConfig from '@arcgis/core/config.js';
import Graphic from '@arcgis/core/Graphic';
import { Point, Polygon, Polyline } from "@arcgis/core/geometry";
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer'

@Component({
  selector: 'app-arcgis',
  templateUrl: './arcgis.component.html',
  styleUrls: ['./arcgis.component.scss']
})
export class ArcgisComponent implements OnInit, OnDestroy {
  private view: any = null;
  // The <div> where we will place the map
  @ViewChild('mapViewNode', { static: true }) private mapViewEl: ElementRef;

  constructor(private zone: NgZone) { }
  setConfigArcgis() {
    esriConfig.apiKey = "YOUR-API-KEY";
    esriConfig.assetsPath = "../assets";
  }
  initializeMap(feature: boolean ): Promise<any>  {
    const container = this.mapViewEl.nativeElement;

    const map = new Map({
      basemap: "arcgis-topographic" // Basemap layer service
    });
    if(feature){
      this.addFeature(map)
    }
    const view = new MapView({
      container,
      map: map,
      center: [-118.805, 34.027], // Longitude, latitude
      zoom: 13, // Zoom level
    });

    this.view = view;
    return this.view.when();
  }
  // initializedView(map): Promise<any> {
  //   const container = this.mapViewEl.nativeElement;
  //   const view = new MapView({
  //     container,
  //     map: map,
  //     center: [-118.805, 34.027], // Longitude, latitude
  //     zoom: 13, // Zoom level
  //   });

  //   this.view = view;
  //   return this.view.when();
  // }
  addFeature(map) {
    const graphicsLayer = new GraphicsLayer();
    map.add(graphicsLayer);

    const point = new Point({ //Create a point
      longitude: -118.80657463861,
      latitude: 34.0005930608889
    });
    const simpleMarkerSymbol = {
      type: "simple-marker",
      color: [226, 119, 40],  // Orange
      outline: {
        color: [255, 255, 255], // White
        width: 1
      }
    };

    const pointGraphic = new Graphic({
      geometry: point,
      symbol: simpleMarkerSymbol
    });
    graphicsLayer.add(pointGraphic);
  }

  ngOnInit(): any {
    this.setConfigArcgis()
    this.zone.runOutsideAngular(() => {
      // Initialize MapView and return an instance of MapView
      this.initializeMap(true).then(() => {
        // The map has been initialized
        this.zone.run(() => {
          console.log('mapView ready: ');
        });
      });

    });
    // const map = this.initializeMap()
    // this.initializedView(map)
    // this.addFeature(map)
    // this.zone.runOutsideAngular(() => {
    //   // Initialize MapView and return an instance of MapView
    //   this.initializeMap().then(() => {
    //     // The map has been initialized
    //     this.zone.run(() => {
    //       console.log('mapView ready: ');
    //     });
    //   });

    // });
  }

  ngOnDestroy(): void {
    if (this.view) {
      // destroy the map view
      this.view.destroy();
    }
  }

}
