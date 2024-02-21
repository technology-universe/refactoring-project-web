import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import {
  ObjTypeModel,
  EconomicSectorModel,
  BaseEntModel,
} from "@shared/models/main.model";

export class InspectionPlanModel {
  "targets": BaseEntModel[];
  "finishTargets": string[];
  "code": string;
  "objects": ObjTypeModel;
  "fields": {
    code: string;
    name: string;
    lgspId: string;
    syncStatus: string;
    syncDate: string;
    id: string;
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
  files: FilesUploadModelV2[];
}

export class InspectionPlanV2Model{
  id: string;
  year: string;
  numInpection: string;
  enactedDecision: string
  approvDecisionDate: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  files: FilesUploadModelV2[];
}
export class SelectionYearModel {
  name: string;
  id: string;
}

export class FilterPlanModel {
  year: string;
  fieldCode: string;
}

export class InspectionTeamDiary {
  "inspectionTeam": {
    "id": string
    "inspectionCode": string
    "decisionDocCode": string
    "references": string
    "suggestion": string
    "decisionMaker": string
    "deadline": string
    "decisionFiles": any[]
    "inspectionPlanFiles": any[]
    "inspectionTeamMembers": any[]
    "name": string
    "inspectionTeamDiaries": any[]
    "createdAt": string
    "updatedAt": string
  }
  "department": string
  "inspectionPeriod": string
  "contents": string
  "inspectionSupervisors": any[]
  "name": string
  "createdAt": string
  "updatedAt": string
  "id": string
}