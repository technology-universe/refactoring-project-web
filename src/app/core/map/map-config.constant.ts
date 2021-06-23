import { BasemapId } from './enums/basemapId';
import { WidgetPosition } from './enums/widgetPosition';

const arcgisVersion = '4.18';
const arcgisServerFolder = 'AllLayes';

export const MapDefaultConfig = { 
    arcgisJsApiSettings: {
        apiUrl: `https://js.arcgis.com/${arcgisVersion}/`,
        cssUrl: `https://js.arcgis.com/${arcgisVersion}/esri/css/main.css`,
    },
    arcgisServerSettings: {
        url: `https://113.161.160.168:6444/arcgis/rest/services/${arcgisServerFolder}`,
        fields: ["*"]
    },
    assetsPath: {
        dev: "/assets",
        prod: "assets/"
    },
    defaultMapSettings: {
        centerLat: 11.168971,
        centerLon: 106.669006,
        zoomLevel: 10,
        basemapId: BasemapId.topo,
        widgets: {
            basemapToggle: {
                position: WidgetPosition.topLeft,
                nextBasemap: BasemapId.hybrid,
            },
            zoom: {
                position: WidgetPosition.topRight,
            },
            scaleBar: {
                position: WidgetPosition.bottomRight,
            },
        }
    },
    animationOptions: {
        animate: true,
        duration: 200,
    },
    highlightFeature: {
        point: {
            type: "simple-marker",  
            style: "square",
            color: [0,0,0,0],
            size: "26px",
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
    }
}