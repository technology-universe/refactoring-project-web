import { ObjTypeModel, EconomicSectorModel } from "@shared/models/main.model";
import { AdmstrProcedSectorModel } from '@app/pages/system-management/business-process-config/shared/models/bp.model';

export class InspectionPlanModel {
    "target": string;
    "code": string;
    "objects": ObjTypeModel;
    "fields": {
      "code": string;
      "name": string;
      "lgspId": string;
      "syncStatus": string;
      "syncDate": string;
      "id": string;
    };
    "type": ObjTypeModel;
    "period": string;
    "start": string;
    "end": string;
    "implementAgency": ObjTypeModel;
    "coordinatingAgency": ObjTypeModel;
    "content": string;
    "note": string;
    "economicSectors": EconomicSectorModel[];
    "id": string;
    "address": string;
    "phoneNumber": string;
    "email": string;
    "createdAt": string;
    "updatedAt": string;
  }

  export class SelectionYearModel {
    name: string;
    id: string;
  }

  export class FilterPlanModel {
    year: string;
    fieldCode: string;
  }