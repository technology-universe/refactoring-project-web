import { LayerListModel } from "@shared/models/layerlist.model";
export class ObjTypeModel {
    id: string;
    createdAt: string;
    code: string;
    name: string;
    objClass: string;
}

export class CreateObjTypeModel {
    code: string;
    name: string;
    objClass: string;
}

export class UpdateObjTypeModel {
    name: string;
}

export class CriteriaModel {
    code: string;
    name: string;
    nameEn: string;
    dataType: string;
    allowShare: number;
    objClassCode: string;
    objClassSubCode: string;
    apiURL: string;
    componentUI: string;
    codeOnDb: string;
    id: string;
    createdAt: string;
  }

export class ObjClassEvent {
    objClass: LayerListModel;
}

export class CriteriaEvent {
    criteria: CriteriaModel;
}