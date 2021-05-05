import { Component, OnInit, ViewChild, ElementRef, OnDestroy, AfterViewInit } from '@angular/core';
import {Location} from '@angular/common'; 
import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';
import esriConfig from '@arcgis/core/config.js';
import Graphic from '@arcgis/core/Graphic';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import { Point, Polygon, Polyline } from "@arcgis/core/geometry";
import ScaleBar from '@arcgis/core/widgets/ScaleBar'
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer'
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
@Component({
  selector: 'app-arcgis',
  templateUrl: './arcgis.component.html',
  styleUrls: ['./arcgis.component.scss']
})
export class ArcgisComponent implements OnInit, OnDestroy, AfterViewInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  private view: any = null;
  private map: any;

  listBaseMap = [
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
      icon: "assets/icon-layer/khu_cong_nghiep.svg",
      url: "https://113.161.160.168:6443/arcgis/rest/services/NenBD/NenBD/MapServer"
    },
    {
      name: "Cụm công nghiệp",
      icon: "assets/icon-layer/cum_cong_nghiep.svg",
      url: "https://113.161.160.168:6443/arcgis/rest/services/NenBD/NenBD/MapServer"
    },
    {
      name: "Chợ",
      icon: "assets/icon-layer/cho.svg",
      url: "https://113.161.160.168:6443/arcgis/rest/services/NenBD/NenBD/MapServer"
    },
    {
      name: "Cơ sở sản xuất nhỏ lẻ",
      icon: "assets/icon-layer/co_so_san_xuat_nho_le.svg",
      url: "https://113.161.160.168:6443/arcgis/rest/services/NenBD/NenBD/MapServer"
    }
  ]
  listLayerIdShow = {}
  showAll = false
  @ViewChild('mapViewNode', { static: true }) private mapViewEl: ElementRef;
  @ViewChild('layerMenu', { static: true }) private layerMenu: ElementRef;
  @ViewChild('searchMenu', { static: true }) private searchMenu: ElementRef;
  @ViewChild('searchRoadMenu', { static: true }) private searchRoadMenu: ElementRef;
  curMenu = ""

  active: string;
  @ViewChild('tabset') tabset;
  constructor(private location: Location) {
    esriConfig.apiKey = "YOUR-API-KEY";
    esriConfig.assetsPath = "../assets";
    for(let id in this.listLayer){
      this.listLayer[id]["id"] = id;
      this.listLayer[id]["show"] = false
    }
  }

  ngOnInit(): any {
    this.initMap();
  }

  ngAfterViewInit(): void {
    if (!this.active) this.active = "system";
    this.tabset.select(this.active); 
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

    var scaleBar = new ScaleBar({
      view: this.view,
      unit: "dual",
      style: "ruler"
    });

    this.view.ui._removeComponents(["zoom"]);
    this.view.ui.add(["compass"], "bottom-left");
    this.view.ui.add(scaleBar, {
      position: "bottom-right"
    });
    // this.addFeature();
  }
  showLayer(id) {
    if (id === -1) {
      this.showAll = !this.showAll;
      if (!this.showAll) {
        for (let item in this.listLayerIdShow) {
          this.map.remove(this.listLayerIdShow[item])
          delete this.listLayerIdShow[item]
          this.listLayer[item]["show"] = false
        }
      } else {
        for (let item in this.listLayer) {
          this.listLayer[item]["show"] = true
          this.addFeature(item)
        }
      }
      return
    }

    let flag = id in this.listLayerIdShow
    if (flag) {
      this.map.remove(this.listLayerIdShow[id])
      delete this.listLayerIdShow[id]
      this.listLayer[id]["show"] = false
    } else {
      this.listLayer[id]["show"] = true
      this.addFeature(id)
    }
    
    if(Object.keys(this.listLayerIdShow).length === 0){
      this.showAll = false
    } else if (Object.keys(this.listLayerIdShow).length === this.listLayer.length){
      this.showAll = true
    }
  }
  addFeature(id) {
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
    if(id in this.listLayerIdShow) {
      return
    }
    let layer = new MapImageLayer({
      url: this.listLayer[id]["url"]
    });
    this.listLayerIdShow[id] = layer
    this.map.add(layer);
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
    if (unit === "up") {
      this.view.zoom = this.view.zoom + 1;
    } else if (unit === "down") {
      this.view.zoom = this.view.zoom - 1;
    }
  }
  changeShowMenu(id){
    let listMenu = {
      "layer": (value) => {
        this.layerMenu.nativeElement.style.display = value
      },
      "search": (value) => {
        this.searchMenu.nativeElement.style.display = value
      },
      "road": (value) => {
        this.searchRoadMenu.nativeElement.style.display = value
      }
    }
    if(this.curMenu === ""){
      this.curMenu = id
      listMenu[this.curMenu]('block')
    } else if(this.curMenu === id){
      listMenu[id]('none')
      this.curMenu = ""
    } else if(id in listMenu) {
      listMenu[this.curMenu]('none')
      listMenu[id]('block')
      this.curMenu = id
    }
    // if(this.layerMenu.nativeElement.style.zIndex == 2){
    //   this.layerMenu.nativeElement.style.zIndex = 0
    // } else {
    //   this.layerMenu.nativeElement.style.zIndex = 2
    // }
  }

  changeTab($event){
    this.active = $event.nextId;
    // this.location.replaceState("data-management/map" + this.active);
  }
}
