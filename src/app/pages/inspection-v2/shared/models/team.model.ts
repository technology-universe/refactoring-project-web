import { FilesUploadModelV2 } from "@app/reused/shared/models/reused.model";
import { InspectionPlanModel, InspectionPlanV2Model } from "./plan.model";
import { BaseEntModel } from "@shared/models/main.model";
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';
import { DepartmentModel, ObjTypeModel } from '@app/shared/models/layerlist.model';
export class InspectionTeamModel {
    "code": string;
    "name": string;
    "decision": string;
    "plan": InspectionPlanModel;
    "createdAt": string;
    "updatedAt": string;
    "id": string;
    targets: BaseEntModel[]
  }
export class InspectionTeamV2Model{
  id: string;
  name:string
  plan: InspectionPlanV2Model;
  inspection: {
    name:string;
    code:string;
  }
  decitionDocCode: string;
  references: string;
  suggestion: string;
  decisionMaker: string;
  contents: string;
  tasks: string;
  deadline: string;
  methods: string;
  progress: string;
  reportModes: string;
  assignments: string;
  facilityCondition: string;
  notes: string;
  decisionFiles: FilesUploadModelV2[];
  inspectionPlanFiles: FilesUploadModelV2[];
  createdAt: string;
  updatedAt: string;
}

export class InspectionTeamV2ModelCustom{
  plan: InspectionPlanV2Model;
  targets:InspectionTeamV2Model[];
}

export class TeamMembersModelPost{
  user:{
    id:string;
  };
  position:{
    code:string;
  };
}
export class TeamMembersModelGet{
  id:string;
  positionCode:string;
  userId:string;
  createdAt:string;
  updatedAt:string
}

export class TeamMembersModelShow{
  user: UsersModel;
  position: ObjTypeModel;
}

export class InspectionTeamSupervisionModel {
  id: string;
  name:string
  inspInspectionTeam: {
    id:string;
  }
  establishmentDecisionNumber: string;
  references: string;
  proposer: string;
  task: string;
  supervisionContent: string;
  monitoringMethod: string;
  progress: string;
  reportMode: string;
  assignment: string;
  facilityCondition: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}