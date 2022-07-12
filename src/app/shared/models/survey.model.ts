import { UsersModel } from "@app/pages/system-management/shared/models/user.model";

export class SurveyModel {
  id: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  description: string;
  estEndDateTime: string;
  estStartDateTime: string;
}

export class SurveyorModel {
  survey: SurveyModel;
  user: UsersModel;
  id: string;
}
