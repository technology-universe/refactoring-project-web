import { LayerListModel } from '@shared/models/layerlist.model';

export class FormSubscribedModel {
    isCreatePage: boolean;
    dataLayer: LayerListModel;
    extendedLayer: LayerListModel;
    enterprise: any;
    extendData: any;
}

export class Inspection {
    code?: string; 
    name?: string;
    type?: string;
    time?: string;
}