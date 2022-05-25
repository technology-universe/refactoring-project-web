import { ObjTypeModel } from "@app/shared/models/layerlist.model";
import { NoSubstitutionTemplateLiteral } from "typescript";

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


export class EnterpriseReportTemplateModel {
  id: string;
  code: string;
  name: string;
  description: string;
  dueDate: string;
  status: string;
  actionButton: string
  // syncDate: string;
  // sectorName: string;
  // admstrSectorLgspId: string;
  // resolvedDate: string;
  // attachedFile: any;
}

export class ObjField {
  name : string;
  isShow : number;
}

export class ObjDataTest {
  cot1 : string;
  cot2 : string;
  cot3 : string;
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
  baseStep: BaseStepModel;
  handlingTime: number;
  upcExpWarningTime: number;
  prevProcStep: ProcStepModel;
  prevProcStepResultValue: string;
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
