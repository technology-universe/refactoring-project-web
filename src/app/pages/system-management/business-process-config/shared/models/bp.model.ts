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

