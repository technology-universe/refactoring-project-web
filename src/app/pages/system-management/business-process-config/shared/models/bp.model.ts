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
  admstrProcedSector: AdmstrProcedSectorModel;
  admstrProced: AdmstrProcedModel;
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

//#region Liên kết bước tổng hợp
export class SaveProcStepsLinkModel {
  "name": string;
  "sourceId": string;
  "targetId": string;
  "source"?: any;
  "target"?: any;
}

export class ActionProcStepsLinkModel {
  source: ProcStepModel;
  target: ProcStepModel;
  name: string;
  id: string;
}

export class ProcStepsLinkModel {
  id: string;
  createdAt: string;
  updatedAt: string;
  admstrProcedSector: AdmstrProcedSectorModel;
  admstrProced: AdmstrProcedModel;
  source: ProcStepModel;
  target: ProcStepModel;
  name: string;
}

//#endregion

