import { LayerListModel } from '@shared/models/layerlist.model';

export class SelectedLayersModal {
    id: string;
    code: string;
    subCode: string;
    name: string;
    mapImageId: number;
}

export class ListFeatureLayersModal {
    data: LayerListModel;
}

export class ImportExcelResultModel {
    data: any;   
    totalElements: number;   
    totalFail: number;
    totalSuccess: number;
}