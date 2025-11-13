import { NationalityModel } from "@app/pages/category/shared/models/nationality.model";
import { ShapeModel } from "./global.model";
import { LogicType } from '../enums/logic-type.enum';
import { ModelType } from '../enums/model-type.enum';
import { FuncModuleCode } from '../enums/func-module-code.enum';
import { FormType } from '../enums/form-type.enum';

export class ObjClassModel {
    code: string;
    codeOnDb?: string;
    createdAt: string;
    funcModuleCode?: FuncModuleCode;
    hasPerm: number;
    hasShape: number;
    iconUrl: string;
    id: string;
    layerUrl: string;
    name: string;
    nameEn: string;
    shapeType: string;
    subCode: string;
    extra: string;
    type?: ModelType;
    formType?: FormType;
    description?: string;
}

export class ObjectFieldModel {
    allowShare: number;
    allowStatistic?: number;
    value?: any;
    code: string;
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
    active?: boolean;
    filterType?: string;
    filterValues?: any;
    logicType?: LogicType;
    children: ObjectFieldModel[];
}

export class ObjTypeModel {
    id?:	string;
    createdAt?: string;
    updatedAt?: string;
    code: string;
    name: string;
    objClass: string;
    styleUI?: string;
    show: string;
}

export class EnterpriseDpiModel {
    name: string;
    abbrName: string;
    code: string;
    address: string;
    email: string;
    phoneNumber: string;
    establishYear: string;//năm thành lập
    note: string;
    id: string;
    objectId: number;
    status: string;
    statusName: string;
    shape: ShapeModel;
    ward: any;
    district: any;
    Nationality: NationalityModel;
    charterCapital:	number;//vốn điều lệ
    mainSector: EconomicSectorModel; //ngành ngề chính
    enterpriseStatus: number;
    numberOfLabor: number; //số lượng lao động
    groupLevel2: EconomicSectorModel;
    type: ObjTypeModel;//loại hình doanh nghiệp
    enterpriseType:	ObjTypeModel;//loại doanh nghiệp
    createdAt: string;
    updatedAt: string;
    statusUpdAt: string;
    legalRep:string; //người đại diện pháp luật
    registrationChange:string //Ngày đăng kí thay đổi
    economicSectors:EconomicSectorModel[];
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

export class BaseEntModel {
    "code": string;
    "name": string;
    "economicSectors": EconomicSectorModel[];
    "district": {
      "code": string;
      "name": string;
      "id": string;
    };
    "objClass": {
      "code": string;
      "subCode": string;
      "name": string;
      "nameEn": string;
    };
    "objClasses": ObjClassModel[];
    "shapeCoords": string;
    "id": string;
    "address": string;
    "status": string;
    "statusUpdAt": string;
    "createdAt": string;
    "updatedAt": string;
    "businessCode": string;
    "businessName": string;
    "businessAddress": string;
}

export class DistrictModel {
    code: string;
    name: string;
    nameEn: string;
    level: string;
    id: string;
    createdAt: string;
    lgspId: string;
    syncStatus: string;
    syncDate: string;
}

export class WardModel {
    code: string;
    name: string;
    nameEn: string;
    level: string;
    id: string;
    createdAt: string;
    lgspId: string;
    syncStatus: string;
    syncDate: string;
    district: DistrictModel;
}

export class GroupObjClassModel {
    id: string;
    seq: number;
    code: string;
    name: string;
    nameEn: string;
    objClasses?: ObjClassV2Model[];
}

export class ObjClassV2Model {
    id: string;
    code: string;
    subCode: string;
    codeOnDb: string;
    name: string;
    nameEn: string;
    hasPerm: number;
    hasTimestamp: number;
    hasShape: number;
    funcModuleCode: string;
    funcModule: any;
    allowShare: number;
    allowStatistic: number;
    objClassGroupId: string;
    objClassGroup: any;
    parentObjClassCode: string;
    status?:{
        code:string;
    }       
    statusCode: string;
    iconUrl?: string;
    shapeType?: string;
    icon?: string;
    color?: string;
    type?: ModelType;
}

export class ObjFieldV2Model {
    allowShare: number;
    allowStatistic?: number;
    value?: any;
    code: string;
    codeOnDb: string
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
    children?: ObjFieldV2Model[];
}

export class ObjFieldDynModel {
    allowShare: number;
    allowStatistic?: number;
    value?: any;
    code: string;
    codeOnDb: string
    createdAt: string;
    dataType: string;
    id: string;
    name: string;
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
}

export class ObjFieldDynViewModel {
    id: string;
    code: string;
    name: string;
    dataType: string;
    objClassCode: string;
    objClassId: string;
    codeOnDb: string;
    seqNum: number;
    required: number;
    type: string;
    tableAliasOnDb: string;
    enabled: boolean;
}

export class ObjTypeV2Model {
    id: string;
    code: string;
    name: string;
    objClass: string;
    show: string;
}

export class ESRReportForm {
    id: string;
    code: string;
    name: string;
    description: string;
    excelTemplateURL: string;
    dueDate: string;
}

export class ESRReportFormVariable {
    id: string;
    code: string;
    name: string;
    mathFormula: string;
    description: string;
    reportFormCode: string;
}