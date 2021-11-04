import { LayerListModel } from '@shared/models/layerlist.model';

export class FormSubscribedModel {
    dataLayer: LayerListModel;
    extendedLayer: LayerListModel;
    enterprise: any;
}

export class Inspection {
    code?: string; 
    name?: string;
    type?: string;
    time?: string;
}