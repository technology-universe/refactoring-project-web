import FeatureLayer from "@arcgis/core/layers/FeatureLayer";

export class SelectedLayers {
    id: string;
    code: string;
    subCode: string;
    layer: FeatureLayer;
}
