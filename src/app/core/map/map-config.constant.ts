import { BasemapId } from './enums/basemapId';
import { WidgetPosition } from './enums/widgetPosition';
import { SpatialRelationship } from './enums/spatialRelationship';
import { Units } from './enums/units';
import { environment } from '@env/environment';

const arcgisVersion = '4.18';
const arcgisServerDataManagementFolder = 'DataManagement';
const arcgisServerZoningManagementFolder = 'ZoningManagement';
const arcgisServerAdministrativeFolder = 'Administrative';
const arcgisServerUrl = environment.ARCGIS_SERVER_URL;
const arcgisServerSXDUrl = environment.ARCGIS_SXD_URL;
const arcgisServerSXDToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6InZucHRhcGkiLCJ1c2VySWQiOiI5MzU1ODMxNy1GNjQ1LUVDMTEtODBCRi0wMDUwNTZBMkNDNzUiLCJkaXNwbGF5TmFtZSI6IlZOUFQgQVBJIiwiaWF0IjoxNjM4ODA4NzU1LCJleHAiOjE2Mzk0MTM1NTV9.ISVnM2-jR_T6CpavFrAeGdNbPv4s_12oi1We-CVgXHU';


export const MapDefaultConfig = { 
    arcgisJsApiSettings: {
        apiUrl: `https://js.arcgis.com/${arcgisVersion}/`,
        cssUrl: `https://js.arcgis.com/${arcgisVersion}/esri/css/main.css`,
    },
    arcgisServerSettings: {
        administrativeUrl: `${arcgisServerUrl}/${arcgisServerAdministrativeFolder}`,
        dataLayerUrl: `${arcgisServerUrl}/${arcgisServerDataManagementFolder}`,
        zoningLayerUrl: `${arcgisServerUrl}/${arcgisServerZoningManagementFolder}`,
        fields: ["*"], 
        imageLayerUrl: `${arcgisServerUrl}/${arcgisServerDataManagementFolder}/AllDataLayers_v1/MapServer`
    },
    basemapSettings: {
        QHPK_SDD: `${arcgisServerSXDUrl}/QuyHoachPhanKhu/MapServer/0?f=json&token=${arcgisServerSXDToken}`,
    },
    assetsPath: {
        dev: "/assets",
        prod: "assets/"
    },
    basemapConfig: {
        cartoUrl: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}.png",
        ggMapUrl: "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
        ggMapOnlyRoadUrl: "https://mt0.google.com/vt/lyrs=r&hl=en&x={x}&y={y}&z={z}",
        mapbox: "https://api.mapbox.com/styles/v1/mapbox/streets-v11/tiles/{z}/{x}/{y}?access_token=pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4NXVycTA2emYycXBndHRqcmZ3N3gifQ.rJcFIG214AriISLbB6B5aw",
        name: "Street Map",
        iconUrl: "assets/icon-layer/basemap/map_streets.png"
    },
    defaultMapSettings: {
        centerLat: 11.168971,
        centerLon: 106.669006,
        zoomLevel: 10,
        basemapId: BasemapId.topo,
        widgets: {
            basemapToggle: {
                position: WidgetPosition.topRight,
                nextBasemap: BasemapId.satellite,
            },
            zoom: {
                position: WidgetPosition.topLeft,
            },
            scaleBar: {
                position: WidgetPosition.bottomRight,
            },
        }
    },
    queryOptions: {
        relationship: SpatialRelationship.intersects,
        distance: 200,
        distanceByZoom: {
            from13: 250,
            from14: 150,
            from15: 100,
            from16: 50,
            from17: 30,
            from18: 12,
            from19toMax: 7
        },
        units: Units.meters,
        outFields: ["*"],
        returnGeometry: true
    },
    animationOptions: {
        animate: true,
        duration: 500,
    },
    highlightFeature: {
        point: {
            type: "simple-marker",  
            style: "square",
            color: [0,0,0,0],
            size: "40px",
            outline: { 
              color: "#39e0fa",
              width: 1.5
            }
        },
        polygon: {
            type: "simple-fill",
            color: [0,0,0,0],
            style: "solid",
            outline: {
                color: "#39e0fa",
                width: 2
            }
        }
    },
    drawGraphic: {
        point: {
            type: "simple-marker",
            style: 'circle',
            color: 'red',
            size: '12px',
          },
        polygon: {
            type: "simple-fill",
            size: "3px",
            color: [196, 229, 255, 0.30],
            outline: {
              color: [0, 143, 255],
              width: 1
            }
          } 
    },
    draggablePointGraphic: {
        type: 'simple-marker',
        style: 'circle',
        color: 'red',
        size: '12px',
        outline: {
            color: [255, 255, 255],
            width: 2
        }
    },
    spatialQueryResult: {
        point: {
            type: "simple-marker",
            style: 'circle',
            color: [ 41, 242, 71, 0.5 ],
            size: '12px',
            outline: {
              color: [ 41, 242, 71, 1 ],
              width: 1
            }
        },
        polygon: {
            type: "simple-fill",
            color: [ 41, 242, 71, 0.5 ],
            style: "solid",
            outline: {
              color: [ 41, 242, 71, 1 ],
              width: 1
            }
        } 
    },
    importExcelData: {
        point: {
            type: "simple-marker",
            style: 'circle',
            color: [ 245, 66, 66, 0.5 ],
            size: '12px',
            outline: {
              color: [ 245, 66, 66, 1 ],
              width: 1
            }
        },
        polygon: {
            type: "simple-fill",
            color: [ 245, 66, 66, 0.5 ],
            style: "solid",
            outline: {
              color: [ 245, 66, 66, 1 ],
              width: 1
            }
        } 
    }
}