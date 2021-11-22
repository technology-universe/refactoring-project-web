import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import { LayerListModel } from '@shared/models/layerlist.model';

export class SelectedLayersModal {
    id: string;
    code: string;
    subCode: string;
    name: string;
    layer: FeatureLayer;
    mapImageId: number;
}

export class ListFeatureLayersModal {
    data: LayerListModel;
    layer: FeatureLayer;
}

export class ImportExcelResultModel {
    data: any;   
    totalElements: number;   
    totalFail: number;
    totalSuccess: number;
}