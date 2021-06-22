import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import { LayerCodeModel } from '@shared/models/layerlist.model';

export class SelectedLayers {
    id: string;
    layer: FeatureLayer;
}
