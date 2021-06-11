import { Component, OnInit, ViewChild, ElementRef, OnDestroy, AfterViewInit, HostListener } from '@angular/core';
import { Location } from '@angular/common';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

import Map from '@arcgis/core/Map';
import MapView from '@arcgis/core/views/MapView';
import Draw from '@arcgis/core/views/2d/draw/Draw';
import esriConfig from '@arcgis/core/config.js';
import Graphic from '@arcgis/core/Graphic';
import MapImageLayer from '@arcgis/core/layers/MapImageLayer';
import { Point, Polygon, Polyline, SpatialReference } from "@arcgis/core/geometry";
import { Extent } from '@arcgis/core/geometry'
import ScaleBar from '@arcgis/core/widgets/ScaleBar';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import { FormControl, FormGroup } from '@angular/forms';
import * as projection from '@arcgis/core/geometry/projection'

import { MapService } from "@core/map/services/map.service"
import { UpdateLayerMenu } from "../shared/models/menu"
@Component({
  selector: 'app-arcgis',
  templateUrl: './arcgis.component.html',
  styleUrls: ['./arcgis.component.scss']
})
export class ArcgisComponent implements OnInit, OnDestroy, AfterViewInit {
  //#region variable of map
  @ViewChild('mapViewNode', { static: true }) private mapViewEl: ElementRef;
  @ViewChild('layerMenu', { static: true }) private layerMenu: ElementRef;
  @ViewChild('searchMenu', { static: true }) private searchMenu: ElementRef;
  @ViewChild('addDataMenu', { static: true }) private addDataMenu: ElementRef;
  @ViewChild('editDataMenu', { static: true }) private editDataMenu: ElementRef;
  private view: any = null;
  private map: any;
  private genenrateDraw;

  //#endregion

  //#region variable of main menu
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  curMenu = ""
  //#endregion

  //#region variable of menu layer
  showAll = false
  listLayer = [
    {
      name: "Cụm công nghiệp",
      icon: "assets/icon-layer/cum_cong_nghiep.svg",
      url: "https://113.161.160.168:6443/arcgis/rest/services/NenBD/NenBD/MapServer",
      value: "industrial-cluster"
    },
    {
      name: "Chợ",
      icon: "assets/icon-layer/cho.svg",
      url: "https://113.161.160.168:6443/arcgis/rest/services/NenBD/NenBD/MapServer",
      value: "market"
    },
    {
      name: "Trung tâm thương mại",
      icon: "assets/icon-layer/co_so_san_xuat_nho_le.svg",
      url: "https://113.161.160.168:6443/arcgis/rest/services/NenBD/NenBD/MapServer",
      value: "mall"
    }
  ]
  listLayerIdShow = {}
  curBasemap = "topo"
  listBaseMap = [
    {
      name: "Bản đồ nền đường phố",
      icon: "assets/icon-layer/road-map.svg",
      id: "topo"
    },
    {
      name: "Bản đồ nền vệ tinh",
      icon: "assets/icon-layer/base-map.svg",
      id: "satellite"
    }
  ]

  public flagChangeListLayer: boolean = true;
  public listLayerData = {
    "listBaseMap": this.listBaseMap,
    "listLayer": this.listLayer,
    "curBaseMap": this.curBasemap,
    "showAll": this.showAll
  }
  public listLayerMethods = {
    "changeBasemap": (id) => {
      this.changeBasemap(id)
    },
    "showLayer": (id) => {
      this.showLayer(id)
    },
    "addDataLayer": (id) => {
      this.changeShowMenu('add')
    }
  }
  //#endregion

  //#region variable of menu search layer
  public flagChangeSearchMenu: boolean = false;
  public searchMenuMethods = {
    "drawPoint": () => {
      this.drawPoint('te')
    },
    "drawPolygon": () => {
      this.drawPolygon()
    },
    "clear": () => {
      this.clearAllDraw()
    },
    "moveTo": (coordinates, zoom) => {
      this.moveTo(coordinates, zoom)
    },
    "changeMenu": () => {
      this.changeShowMenu('edit')
    }
  }
  public searchMenuDatas = {
    "listLayer": this.listLayer
  }
  //#endregion

  //#region add data menu 

  public updateMenuMethods = {
    "draw": () => {
      this.drawPoint('add')
    },
    "clear": () => {
      this.clearAllDraw()
    },
    "moveTo": (coordinates, zoom) => {
      this.moveTo(coordinates, zoom)
    }
  }
  public updateMenuData: UpdateLayerMenu = {
    "listLayer": this.listLayer
  };
  public flagChangeAddMenu: boolean = false;
  //#endregion

  //#region edit data menu
  public flagChangeEditMenu: boolean = true;
  public editMenuData = {
    "listLayer": this.listLayer,
    "id": '',
    "layer": ''
  }
  public editMenuMethod = {
    "return": () => {
      this.changeShowMenu('search');
      this.flagChangeSearchMenu = !this.flagChangeSearchMenu
    }
  }
  //#endregion
  constructor(private location: Location, private MapServiceCore: MapService) {
    esriConfig.apiKey = "YOUR-API-KEY";
    esriConfig.assetsPath = "../assets";
    for (let id in this.listLayer) {
      this.listLayer[id]["id"] = id;
      this.listLayer[id]["show"] = false
    }
  }

  ngOnInit(): any {
    
  }

  ngAfterViewInit(): void {
    this.initMap();
    // if (!this.active) this.active = "system";
    // this.tabset.select(this.active);
  }

  ngOnDestroy(): void {
    if (this.view) {
      this.view.destroy();
    }
  }

  //#region Feature of Map
  initMap() {
    const container = this.mapViewEl.nativeElement;

    this.map = new Map({
      basemap: this.curBasemap //topo, satellite, dark-gray, national-geographic. osm
    });

    this.view = new MapView({
      container,
      map: this.map,
      center: [106.66900634765626, 11.168971058888856], // Longitude, latitude
      zoom: 10,
      // spatialReference: { wkid: 4756 }
    });
    this.view.spatialReference = new SpatialReference({ "wkid": 102100 })
    // this.view.extent = new Extent({
    //   xmin: -9177882,
    //   ymin: 4246761,
    //   xmax: -9176720,
    //   ymax: 4247967,
    //   spatialReference: new SpatialReference({wkid:102667})
    // });
    // this.view.on("click", function(event){
    //   console.log(event.mapPoint.latitude, event.mapPoint.longitude)
    //   const action = draw.create("polyline");
    // });

    var scaleBar = new ScaleBar({
      view: this.view,
      unit: "dual",
      style: "ruler"
    });

    this.view.ui._removeComponents(["zoom"]);
    // this.view.ui.add(["compass"], "bottom-left");
    this.view.ui.add(scaleBar, {
      position: "bottom-right"
    });
    // this.addFeature();
  }
  showLayer(id) {
    if (id === -1) {
      this.showAll = !this.showAll;
      this.listLayerData['showAll'] = this.showAll
      this.flagChangeListLayer = !this.flagChangeListLayer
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

    if (Object.keys(this.listLayerIdShow).length === 0) {
      this.showAll = false
    } else if (Object.keys(this.listLayerIdShow).length === this.listLayer.length) {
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
    if (id in this.listLayerIdShow) {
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
  moveTo(coordinates, zoom) {
    this.view.graphics.removeAll()
    const point = {
      type: 'point', // autocasts as /Point
      longitude: coordinates[0],
      latitude: coordinates[1],
      spatialReference: this.MapServiceCore.spatialReferenceVn2000BDG()
    };
    const symb = {
      type: "simple-marker",
      style: 'circle',
      color: 'red',
      size: '16px',
    }
    
    const graphic = new Graphic({
      geometry: point,
      symbol: symb
    });
    this.view.graphics.add(graphic);

    this.view.goTo({
      center: point
    })
  }

  changeBasemap(id) {
    this.curBasemap = id
    this.listLayerData['curBaseMap'] = id
    this.flagChangeListLayer = !this.flagChangeListLayer
    this.map.basemap = id
  }

  clearAllDraw() {
    this.view.graphics.removeAll()
    if (this.genenrateDraw) {
      this.genenrateDraw.reset()
    }
  }
  drawPoint(id) {
    this.view.when(() => {
      this.clearAllDraw();
      if (!this.genenrateDraw) {
        this.genenrateDraw = new Draw({
          view: this.view
        });
      }
      this.enableCreatePoint(this.genenrateDraw, id);
    });
  }
  // https://developers.arcgis.com/javascript/latest/api-reference/esri-views-draw-PointDrawAction.html
  enableCreatePoint(draw, id): void {
    const action = draw.create('point');
    action.on('cursor-update', evt => {
      this.createPointGraphic(evt.coordinates, id);
    });
    action.on('draw-complete', evt => {
      const result = this.createPointGraphic(evt.coordinates, id);
      if (id === 'add') {
        console.log(result.longitude, result.latitude)
        this.updateMenuData["coordinates"] = [result.longitude, result.latitude];
        this.flagChangeAddMenu = !this.flagChangeAddMenu;
      }

      // projects an array of points
      projection.load().then(() => {
        const outSpatialReference = new SpatialReference({
          wkid: 5899
        });
        const inSpatialReference = new SpatialReference({
          wkid: 3857
        });
        for(let item of this.view.graphics.items){
          // console.log(item)
          // console.log(projection.project(item, outSpatialReference))
        }
      })

    })
  }

  createPointGraphic(coordinates, id): any {
    this.view.graphics.removeAll()
    const point = {
      type: 'point', // autocasts as /Point
      x: coordinates[0],
      y: coordinates[1],
      spatialReference: this.view.spatialReference
    };
    // let outSpatialReference = {
    //   wkid: 54044
    // };
    // // projects an array of points
    // let tes = new Geometry()
    // let projectedPoints = project(, { wkid: 54044});
    // projectedPoints.forEach(function(point) {
    //   console.log(point.x, point.y);
    // });
    const symb = {
      // type: "picture-marker", // autocasts as SimpleMarkerSymbol
      // url: `../${id}`,
      type: "simple-marker",
      style: 'circle',
      color: 'red',
      size: '16px',
      // outline: { // autocasts as SimpleLineSymbol
      //   color: [255, 255, 0],
      //   width: 3
      // }
    }
    
    const graphic = new Graphic({
      geometry: point,
      symbol: symb
    });
    this.view.graphics.add(graphic);
    return graphic.geometry
  }

  drawPolygon() {
    this.view.when(() => {
      this.clearAllDraw();
      if (!this.genenrateDraw) {
        this.genenrateDraw = new Draw({
          view: this.view
        });
      }
      this.enableCreateArea(this.genenrateDraw);
    });
  }
  enableCreateArea(draw) {
    var action = draw.create("polygon", {
      mode: "click"//Click to add
    });
    // Get focus
    this.view.focus();

    // Vertex add event
    action.on("vertex-add", this.createPolygon);


    //Vertex removal event
    action.on("vertex-remove", this.createPolygon);


    // mouse movement event
    action.on("cursor-update", this.createPolygon);


    // Draw completion event
    action.on("draw-complete", this.createPolygon);


  }
  createPolygon(event) {
    //Get all vertices
    var vertices = event.vertices;
    //Draw before clearing
    this.view.graphics.removeAll();

    // Generate drawn graphics
    const simpleMarkerSymbol = {
      type: "simple-fill",
      size: "8px",
      color: [196, 229, 255, 0.30],
      outline: {
        color: [0, 143, 255],
        width: 1
      }
    }
    var graphic = new Graphic({
      geometry: new Polygon({
        hasZ: false,
        hasM: false,
        rings: [vertices],
        spatialReference: this.view.spatialReference
      }),
      symbol: simpleMarkerSymbol
    });
    // Add the drawn graphics to the view
    this.view.graphics.add(graphic);
  }

  //#endregion

  //#region Feature of Menu layer
  changeShowMenu(id) {
    this.clearAllDraw();
    if (this.genenrateDraw) {
      this.genenrateDraw.reset()
    }
    const listMenu = {
      "layer": (value) => {
        this.layerMenu.nativeElement.style.display = value;
      },
      "search": (value) => {
        this.searchMenu.nativeElement.style.display = value;
      },
      "add": (value) => {
        if (value === 'block') {
          this.drawPoint(id);
          this.flagChangeAddMenu = !this.flagChangeAddMenu;
        }
        this.addDataMenu.nativeElement.style.display = value;
      },
      "edit": (value) => {
        this.editDataMenu.nativeElement.style.display = value
      }
    }
    if (this.curMenu === "") {
      this.curMenu = id
      listMenu[this.curMenu]('block')
    } else if (this.curMenu === id) {
      listMenu[id]('none')
      this.curMenu = ""
    } else if (id in listMenu) {
      listMenu[this.curMenu]('none')
      listMenu[id]('block')
      this.curMenu = id
    }
  }
  getSearchData(event) {
    this.editMenuData['id'] = event['id'];
    this.editMenuData['layer'] = event['layer'];
    this.flagChangeEditMenu = !this.flagChangeEditMenu;
  }
  //#endregion
}
