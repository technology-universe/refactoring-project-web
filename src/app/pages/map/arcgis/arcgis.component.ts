import { Component, OnInit, ViewChild, ElementRef, NgZone } from '@angular/core';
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
export class ArcgisComponent implements OnInit {
  private view: any = null;

  // The <div> where we will place the map
  @ViewChild('mapViewNode', { static: true }) private mapViewEl: ElementRef;

  title = 'ng-cli';

  constructor(private zone: NgZone) { }

  initializeMap(): Promise<any> {
    const container = this.mapViewEl.nativeElement;
    const map = new Map({
      basemap: "arcgis-topographic" // Basemap layer service
    });

    const view = new MapView({
      container,
      map: map,
      center: [-118.805, 34.027], // Longitude, latitude
      zoom: 13, // Zoom level
    });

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

    // // Create a line geometry
    // const polyline = new Polyline({
    //   paths: [[
    //     [-118.821527826096, 34.0139576938577], //Longitude, latitude
    //     [-118.814893761649, 34.0080602407843], //Longitude, latitude
    //     [-118.808878330345, 34.0016642996246]  //Longitude, latitude
    //   ]]
    // });
    // const simpleLineSymbol = {
    //   type: "simple-line",
    //   color: [226, 119, 40], // Orange
    //   width: 2
    // };

    // const polylineGraphic = new Graphic({
    //   geometry: polyline,
    //   symbol: simpleLineSymbol
    // });
    // graphicsLayer.add(polylineGraphic);

    // // Create a polygon geometry
    // const polygon = new Polygon({
    //   rings: [[
    //     [-118.818984489994, 34.0137559967283], //Longitude, latitude
    //     [-118.806796597377, 34.0215816298725], //Longitude, latitude
    //     [-118.791432890735, 34.0163883241613], //Longitude, latitude
    //     [-118.79596686535, 34.008564864635],   //Longitude, latitude
    //     [-118.808558110679, 34.0035027131376]  //Longitude, latitude
    //   ]]
    // });

    // const simpleFillSymbol = {
    //   type: "simple-fill",
    //   color: [227, 139, 79, 0.8],  // Orange, opacity 80%
    //   outline: {
    //     color: [255, 255, 255],
    //     width: 1
    //   }
    // };

    // const popupTemplate = {
    //   title: "{Name}",
    //   content: "{Description}"
    // }
    // const attributes = {
    //   Name: "Graphic",
    //   Description: "I am a polygon"
    // }

    // const polygonGraphic = new Graphic({
    //   geometry: polygon,
    //   symbol: simpleFillSymbol,

    //   attributes: attributes,
    //   popupTemplate: popupTemplate

    // });
    // graphicsLayer.add(polygonGraphic);

    this.view = view;
    return this.view.when();
  }

  ngOnInit(): any {

    // Required: Set this property to insure assets resolve correctly.
    // IMPORTANT: the directory path may be different between your production app and your dev app
    esriConfig.apiKey = "YOUR-API-KEY";

    this.zone.runOutsideAngular(() => {
      // Initialize MapView and return an instance of MapView
      this.initializeMap().then(() => {
        // The map has been initialized
        this.zone.run(() => {
          console.log('mapView ready: ');
        });
      });

    });
  }

  ngOnDestroy(): void {
    if (this.view) {
      // destroy the map view
      this.view.destroy();
    }
  }

}
