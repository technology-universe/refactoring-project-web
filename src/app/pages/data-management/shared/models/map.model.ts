import FeatureLayer from "@arcgis/core/layers/FeatureLayer"

export class SelectedLayers {
    id: string;
    layer: FeatureLayer;
}

export class ClickResultModel {
    data: any;
    objClassCode: string;
}
