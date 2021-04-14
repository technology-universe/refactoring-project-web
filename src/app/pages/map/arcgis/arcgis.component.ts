import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';
import esriConfig from '@arcgis/core/config.js';
import Graphic from '@arcgis/core/Graphic';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import { Point, Polygon, Polyline } from "@arcgis/core/geometry";
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer'
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
@Component({
  selector: 'app-arcgis',
  templateUrl: './arcgis.component.html',
  styleUrls: ['./arcgis.component.scss']
})
export class ArcgisComponent implements OnInit, OnDestroy {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  private view: any = null;

  listBaseMap =  [
    {
      name: "Bản đồ nền đường phố",
      icon: "assets/icon-layer/road-map.svg"
    }, 
    {
      name: "Bản đồ nền vệ tinh",
      icon: "assets/icon-layer/base-map.svg"
    }
  ]
  listLayer = [
    {
      name: "Khu công nghiệp",
      icon: "assets/icon-layer/khu_cong_nghiep.svg"
    },
    {
      name: "Cụm công nghiệp",
      icon: "assets/icon-layer/cum_cong_nghiep.svg"
    },
    {
      name: "Chợ",
      icon: "assets/icon-layer/cho.svg"
    },
    {
      name: "Cơ sở sản xuất nhỏ lẻ",
      icon: "assets/icon-layer/co_so_san_xuat_nho_le.svg"
    }
  ]

  map: any;
  @ViewChild('mapViewNode', { static: true }) private mapViewEl: ElementRef;

  constructor() {
    esriConfig.apiKey = "YOUR-API-KEY";
    esriConfig.assetsPath = "../assets";
  }

  ngOnInit(): any {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.view) {
      this.view.destroy();
    }
  }

  initMap() {
    const container = this.mapViewEl.nativeElement;

    this.map = new Map({
      basemap: "satellite" //topo, satellite, dark-gray, national-geographic. osm
    });

    this.view = new MapView({
      container,
      map: this.map,
      center: [106.66900634765626, 11.168971058888856], // Longitude, latitude
      zoom: 10,
    });

    this.view.ui._removeComponents(["zoom"]);

    this.addFeature(this.map);
  }

  addFeature(map) {
    // const graphicsLayer = new GraphicsLayer();

    // const point = new Point({ 
    //   longitude: 106.66900634765626,
    //   latitude: 11.168971058888856
    // });

    // const simpleMarkerSymbol = {
    //   type: "simple-marker",
    //   color: [226, 119, 40],
    //   outline: {
    //     color: [255, 255, 255],
    //     width: 1
    //   }
    // };

    // const pointGraphic = new Graphic({
    //   geometry: point,
    //   symbol: simpleMarkerSymbol
    // });
    // graphicsLayer.add(pointGraphic);
    // map.add(graphicsLayer);
    // this.view.ui.add(["attribution", "zoom"], "bottom-right");
    this.view.ui.add(["compass"], "bottom-left");
    var layer = new MapImageLayer({
      url: "https://113.161.160.168:6443/arcgis/rest/services/NenBD/NenBD/MapServer"
    });
    map.add(layer);
  }
  returnCenter() {
    this.view.goTo({
      center: [106.66900634765626, 11.168971058888856]
    })
  }
  returnHome() {
    this.view.goTo({
      center: [106.66900634765626, 11.168971058888856],
      zoom: 10,
      rotation: 0
    })
  }
  setZoomMap(unit) {
    if(unit === "up") {
      this.view.zoom = this.view.zoom + 1;
    } else if (unit === "down") {
      this.view.zoom = this.view.zoom - 1;
    }
  }
}
