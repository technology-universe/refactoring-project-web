import { ObjTypeModel, EconomicSectorModel, BaseEntModel } from "@shared/models/main.model";

export class InspectionPlanModel {
    "targets": BaseEntModel[];
    "finishTargets": string[];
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
    name?: string;
  }

  export class SelectionYearModel {
    name: string;
    id: string;
  }

  export class FilterPlanModel {
    year: string;
    fieldCode: string;
  }