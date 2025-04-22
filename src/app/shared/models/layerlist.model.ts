import { Tile, VectorImage } from "ol/layer";
import TileSource from 'ol/source/Tile';
import VectorSource from "ol/source/Vector";
import { ShapeModel } from "./global.model";
import { ModelType } from '../enums/model-type.enum';
import { FuncModuleCode } from '../enums/func-module-code.enum';
import { Icon } from 'ol/style';

export class LayerListModel {
    allowShare: number; // chia sẻ
    allowStatistic: number // thống kê
    ​​​code: string;
    codeOnDb: string;
    createdAt: string;
    funcModuleCode?: FuncModuleCode;
    hasPerm: number; ​​
    hasShape: number;  ​​
    iconUrl: string;  ​​
    id: string;​​
    layerUrl: string;  ​​
    name: string; ​​
    nameEn: string;  ​
    decription: string;​
    shapeType: string;  ​​
    subCode: string;
    extra: string;
    tileLayer?: Tile<TileSource>;
    vectorImageLayer?: VectorImage<VectorSource>;
    status:{
        code:string;
        name:string;
    }       
    statusCode: string;
    seqNumInGroup: number;
    layerGroupCode:string;
    type: ModelType;
    tableStatus?: {
        code:string;
        name:string;
    };
    parentObjClassCode?: string
    icon?: Icon;
}

export class DepartmentModel{
    code:string;
    id:string;
    name:string;
    parentId:string;
    show:string
}
export class SurveyStatusModel {
    name: string;
    code: string;
    objClass: string;
}

export class SurveyListModel {
    id: string;
    code: string;
    name: string;
    description: string;
    objClass: LayerListModel;
    estStartDateTime: string;
    estEndDateTime: string;
    actStartDateTime: string;
    actEndDateTime: string;
    status: SurveyStatusModel;
    createdAt: string;
    updatedAt: string;
}

export class UserListModel {
    id: string | undefined;
    name: string;
    content1: string;
    content2: string;
}

export class LayerGroupModel {
    layerName?: string;
    code?: string;
    isFolder: boolean;
    isOpen?: boolean;
    childrend: LayerListModel[];
    id: string;
    seqNum: number;
    show: string;
}

export class ActionLayerGroupModel {
    data: LayerGroupModel;
    id: string;
    action: string;
}

export class CreateLayerGroupModel {
    name: string;
    code: string;
    objClass: string;
    seqNum: number;
    show: string;
}

export class LayerFieldsModel {
    allowShare: number;
    allowStatistic?: number;
    value?: any;
    code: string;
    codeOnDb?: string;
    createdAt: string;
    dataType: string;
    id: string;
    name: string;
    displayName?: string;
    nameEn: string;
    objClassCode: string;
    objClassSubCode: string;
    apiURL: string;
    componentUI: string;
    seqNum: number;
    required: number;
    parentCode: string;
    parentCondition: string;
    preventEdit?: number;
    minSize?: number;
    maxSize?: number;
    minValue?: string;
    maxValue?: string;
    validateRegex?: string;
    extra: string;
    fieldSize?: number;
    fieldType?: ObjTypeModel;
    children?: LayerFieldsModel[];
}




export class FieldsModelColumn extends  LayerFieldsModel{
  isColumn:number;
}

export class LayerEditorModel {
    code: string;
    subCode: string;
    name: string;
}

export class ClickResultModel {
    data: any;
    objClass: LayerEditorModel;
}

export class UpdateObjFieldModel {
    code: string;
    name: string;
    nameEn: string;
    seqNum: number;
    required: number;
    allowStatistic: number;
    fieldType?: ObjTypeModel;
}

export class CreateObjFieldModel extends UpdateObjFieldModel {
    Code: string;
    CodeOnDb?: string;
    DataType: string;
    AllowShare: number;
    ObjClassCode: string;
    apiURL: string;
    componentUI: string;
    ValidateRegex: any;
    maxSize: number;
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

export class EnterpriseDpiModel {
    name: string;
    abbrName: string;
    code: string;
    address: string;
    email: string;
    phoneNumber: string;
    establishYear: string;
    note: string;
    economicSectors: EconomicSectorModel[];
    id: string;
    objectId: number;
    status: string;
    statusName: string;
    shape: ShapeModel;
    ward: any;
    district: any;
    legalRep: string;
    charterCapital:	number;
    mainSector: EconomicSectorModel;
    enterpriseStatus: number;
    registrationChange:	string;
    numberOfLabor: number;
    group: EconomicSectorModel;
    type: ObjTypeModel;
    enterpriseType:	ObjTypeModel;
    createdAt: string;
    updatedAt: string;
    statusUpdAt: string;
}

export class EconomicSectorModel {
    id:	string;
    createdAt: string;
    updatedAt: string;
    code: string;
    name: string;
    show: string;
    parentCode:	string;
    parentId: string;
    level: string;
    lgspId:	string;
    syncStatus:	string;
    syncDate: string;
    parent:	EconomicSectorModel;
    childCount:	number;
}

export class ObjTypeModel {
    id:	string;
    createdAt: string;
    updatedAt: string;
    code: string;
    name: string;
    objClass: string;
}

export class ChildTableModel {
    code: string;
    subCode: string;
    name: string;
    iconCode?: string;
    btnColor?: string;
    parentObjClassCode?: string;
}

export class DataRequirementResultModel {
    isValid: boolean;
    invalidFields: string[];
}
