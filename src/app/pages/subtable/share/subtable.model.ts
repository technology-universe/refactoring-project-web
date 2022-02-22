import { ObjTypeModel, EconomicSectorModel, BaseEntModel } from "@shared/models/main.model";


export class ObjFieldModel {
    allowShare: number;
    allowStatistic?: number;
    value?: any;
    code: string;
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
}
export class EnterpriseModel {
    createdAt: string;
    updatedAt: string;
    name: string;
    address: string;
    code: string;
    id: string;
    objectId: number;
    phoneNumber: string;
    phoneNumber2: string;
    email: string;
    note: string;
    status: string;
    statusUpdAt: string;
    statusName: string;
    // economicSectors: EconomicSectorModel[];
    legalRep: string;
    abbrName: string;
    charterCapital: number;
    // mainSector: MainSectorModel;
    enterpriseStatus: number;
    establishYear: string;
    registrationChange: string;
    // groupLevel2: EconomicSectorModel;
    // groupLevel1: EconomicSectorModel;
    // type: TypeModel;
    // enterpriseType: TypeModel;
    numberOfLabor: number;
}
export class LayerFieldsModel {
    allowShare: number;
    allowStatistic?: number;
    value?: any;
    code: string;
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
export class EnterpriseModelUser {
    userId: string;
    objClassCode: string;
    objClassSubCode: string;
    objClassName: string;
    code: string;
    accept?: string;
    id?:string;
    parentCode: string
}
export class UserModel {
    birthday: string;
    createdAt: string;
    department: { id: string; code: string; name: string; }
    email: string;
    firstName: string;
    id: string;
    lastName: string;
    phone: string;
    role: { code: string; name: string; id: string; }
    status: { code: string; name: string; objClass: string; styleUI: string; }
    statusUpdAt: string;
    updatedAt: string;
    username: string;
    enterprise: EnterpriseModelUser
}

export class ChildTableModel {
    code: string;
    subCode: string;
    name: string;
    iconCode?: string;
    btnColor?: string;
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
export class InspectionPlanModel {
    targets: BaseEntModel[];
    finishTargets: string[];
    code: string;
    objects: ObjTypeModel;
    fields: {
        code: string;
        name: string;
        lgspId: string;
        syncStatus: string;
        syncDate: string;
        id: string;
    };
    type: ObjTypeModel;
    period: string;
    start: string;
    end: string;
    implementAgency: ObjTypeModel;
    coordinatingAgency: ObjTypeModel;
    content: string;
    note: string;
    economicSectors: EconomicSectorModel[];
    id: string;
    address: string;
    phoneNumber: string;
    email: string;
    createdAt: string;
    updatedAt: string;
    name?: string;
}