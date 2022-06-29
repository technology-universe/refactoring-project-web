import { ElementRef, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { HttpClient } from "@angular/common/http";

import { Map, View } from 'ol';
import { Image, Tile } from 'ol/layer';
import OSM from "ol/source/OSM";
import ImageWMS from 'ol/source/ImageWMS';
import { register } from 'ol/proj/proj4';
import { fromLonLat, transformExtent } from 'ol/proj';

import proj4 from 'proj4';

@Injectable({
  providedIn: "root",
})
export class MapServiceOL {
  //#region Constant

  private readonly MAIN_API_URL = environment.MAIN_API_URL;
  private readonly GEOSERVER_API_URL = 'http://10.70.123.107:8080/geoserver/DOIT_DEV/wms';
  private readonly PROJCS_NAME_DEFAULT = 'EPSG:4326';
  private readonly PROJCS_NAME = 'EPSG:8439';
  private readonly WKT: string =
    `PROJCS["${this.PROJCS_NAME}", 
      GEOGCS["${this.PROJCS_NAME}", 
        DATUM["D_${this.PROJCS_NAME}", 
          SPHEROID["WGS84", 6378137.0, 298.257223563]], 
        PRIMEM["Greenwich", 0.0], 
        UNIT["degree", 0.017453292519943295], 
        AXIS["Longitude", EAST], 
        AXIS["Latitude", NORTH]], 
      PROJECTION["Transverse_Mercator"], 
      PARAMETER["central_meridian", 105.75], 
      PARAMETER["latitude_of_origin", 0.0], 
      PARAMETER["scale_factor", 0.9999], 
      PARAMETER["false_easting", 500000.0], 
      PARAMETER["false_northing", 0.0], 
      UNIT["m", 1.0], 
      AXIS["x", EAST], 
      AXIS["y", NORTH], 
      AUTHORITY["EPSG","8439"]
    ]`;

  //#endregion

  //#region Variable

  _map: Map;

  //#endregion

  constructor(private http: HttpClient) {
    proj4.defs(this.PROJCS_NAME, this.WKT);
    register(proj4);
  }

  public initDefaultMap(mapElementRef?: ElementRef, options?: any): void {
    const extent = transformExtent(
      [106.32832384799225, 10.863596593246372, 106.96649000204668, 11.501920496021615],
      this.PROJCS_NAME_DEFAULT,
      this.PROJCS_NAME,
    );
    const districtLayer = new Image({
      extent: extent,
      source: new ImageWMS({
        url: this.GEOSERVER_API_URL,
        params: {
          'LAYERS': 'DOIT_DEV:PC_Districts',
        },
        ratio: 1,
        serverType: 'geoserver',
        projection: this.PROJCS_NAME,
      }),
    });

    this._map = new Map({
      view: new View({
        projection: this.PROJCS_NAME,
        center: fromLonLat([106.58, 11], this.PROJCS_NAME),
        zoom: 10,
        minZoom: 10,
        maxZoom: 19,
      }),
      layers: [
        new Tile({
          source: new OSM({
            url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}'
          }),
        }),
        districtLayer,
      ],
      target: mapElementRef?.nativeElement
    });
  }

}
