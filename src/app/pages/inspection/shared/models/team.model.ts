import { InspectionPlanModel } from './plan.model';
import { BaseEntModel } from '@shared/models/main.model';

export class InspectionTeamModel {
  'code': string;
  'name': string;
  'decision': string;
  'plan': InspectionPlanModel;
  'createdAt': string;
  'updatedAt': string;
  'id': string;
  targets: BaseEntModel[];
}

export class TeamMembersModelShow {
  'code': string;
  'name': string;
  'decision': string;
  'plan': InspectionPlanModel;
  'createdAt': string;
  'updatedAt': string;
  'id': string;
  targets: BaseEntModel[];
}
