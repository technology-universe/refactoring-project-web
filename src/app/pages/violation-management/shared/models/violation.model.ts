import { ObjTypeModel } from "@app/shared/models/main.model";

export class Persion{
    id:string;
    violation? : string;
    name : string;
    gender : object;
    birthday : string;
    address : string;
    job : string;
    identificationNumber : string;
    issuedDate : string;
    authority : string;
    createdAt : string;
    updatedAt : string;
    appliedFields : string;
}

export class Organization{
    bussinessCode: string;
    bussinessName: string;
    bussinessAddress: string;
    certNumber: string;
    certIssuedDate: string;
    certAuthority: string;
}

export class Participants{
    id:string;
    violation? : string;
    name : string;
    position : string;
    agency : string;
    participantType : string;
    createdAt : string;
    updatedAt : string;
    appliedFields : string;
}


export class HAVViolationModel{
    id? : string;
    makingRecordDate: string;
    makingRecordPlace: string;
    makingRecordReason: string
    targetType: ObjTypeViolation;
    organization: Organization;
    person?: Persion;
    participants: Participants[];
    behavior: string;
    specified: string;
    sufferDamageTarget: string;
    opinionOfTarget: string;
    opinionOfGoverment: string;
    opinionOfSufferDamageTarget: string;
    explainForm: ObjTypeViolation;
    handOverDate: string;
    dataSource: ObjTypeViolation;
    inspectionTeam: any;
    inspection: any;
    createdAt: string;
    updatedAt: string;
    appliedFields: string;
}
export class ObjTypeViolation extends ObjTypeModel{
    show: string;
    parentCode?: string;
    appliedFields?: string;
}

