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
    participants: [];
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


//#region Lĩnh vực + Thủ tục
export class AdmstrProcedSectorModel {
  code: string;
  name: string;
  lgspId: string;
  syncStatus: string;
  syncDate: string;
  id: string;
}

export class AdmstrProcedModel {
  code: string;
  name: string;
  admstrProcedSectorId: string;
  lgspId: string;
  syncStatus: string;
  syncDate: string;
  sectorName: string;
  admstrSectorLgspId: string;
  resolvedDate: string;
  attachedFile: any;
  id: string;
}

export class OpenSelectionModalModel {
  admstrProcedSectorId: string;
  admstrProcedId: string;
  admstrProcedSector: AdmstrProcedSectorModel;
  admstrProced: AdmstrProcedModel;
}

export class SelectionModel {
  admstrProcedSector: AdmstrProcedSectorModel;
  admstrProced: AdmstrProcedModel;
}
//#endregion

//#region Quy trình nghiệp vụ
export class ProcessModel {
  id: string;
  createdAt: string;
  name: string;
  admstrProcedSector: AdmstrProcedSectorModel;
  admstrProced: AdmstrProcedModel;
}

export class ActionProcessModel {
  name: string;
  admstrProcedSector: {
    id: string;
  };
  admstrProced: {
    id: string;
  };
}

export class BaseStepModel {
  id: string;
  createdAt: string;
  code: string;
  name: string;
  resultDataType: string;
  resultValueRange: string;
}

export class ProcStepModel {
  id: string;
  createdAt: string;
  name: string;
  process: ProcessModel;
  admstrViolationPBBaseStep: BaseStepModel;
  handlingTime: number;
  upcExpWarningTime: number;
  prevProcStep: ProcStepModel;
  prevProcStepResultValue: string;
}

export class ProcStepLinkModel {
  source: ProcStepModel;
  target: ProcStepModel;
  name: string;
  id: string;
}

export class ActionProcStepModel {
  appliedFields: string[];
  name: string;
  admstrProcedSector: {
    id: string;
  };
  admstrProced: {
    id: string;
  };
  handlingTime: number;
  upcExpWarningTime: number;
}
//#endregion

//Process Management
export class UpdateProcessModel {
  name: string;
}

// Criteria Management
export class CriteriaModel {
  id: string
  name: string
  appraisalType: ObjTypeModel
  admstrProcedSector: AdmstrProcedSectorModel
  parent: CriteriaModel
}

export class ProcedSectorEvent {
  procedSector: AdmstrProcedSectorModel;
}

export class CriteriaEvent {
  criteria: CriteriaModel;
}

export class AdmstrProcedCriteriaModel {
  id: string
  admstrProced: AdmstrProcedModel
  criteria: CriteriaModel
}
