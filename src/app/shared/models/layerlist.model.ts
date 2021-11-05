export class LayerListModel {
    ​​​code: string;
    createdAt: string;
    funcModuleCode: string;
    hasPerm: number; ​​
    hasShape: number;  ​​
    iconUrl: string;  ​​
    id: string;​​
    layerUrl: string;  ​​
    name: string; ​​
    nameEn: string;  ​​
    shapeType: string;  ​​
    subCode: string;
}

export class LayerFieldsModel {
    allowShare: number; ​​
    allowStatistic?: number;
    ​​​code: string;
    createdAt: string;
    dataType: string;​​
    id: string;​​
    name: string; ​​
    nameEn: string;  ​​
    objClassCode: string;  ​​
    objClassSubCode: string;
    apiURL: string;
    componentUI: string;
    seqNum: number;
    required: number;
}

export class LayerEditorModel {
    ​​​code: string;
    subCode: string;​​
    name: string;
}

export class ClickResultModel {
    data: any;
    objClass: LayerEditorModel;
}

export class UpdateObjFieldModel {
    name: string;
    nameEn: string;
    seqNum: number;
    required: number;
    allowStatistic: number;
}

export class PopupDataModel {
    value: any;
    name: string;
    seqNumber: number;
    dataType: string;
}

export class ObjClassEvent {
    objClass: LayerListModel;
}