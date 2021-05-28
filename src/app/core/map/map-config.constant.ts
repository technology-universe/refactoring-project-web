import { BasemapId } from './enums/basemapId';
import { WidgetPosition } from './enums/widgetPosition';

const arcgisVersion = '4.18';

export const MapDefaultConfig = { 
    arcgisJsApiSettings: {
        apiUrl: `https://js.arcgis.com/${arcgisVersion}/`,
        cssUrl: `https://js.arcgis.com/${arcgisVersion}/esri/css/main.css`,
    },
    defaultMapSettings: {
        centerLat: 11.168971058888856,
        centerLon: 106.66900634765626,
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
        },
        wkid: 102100
    },
}