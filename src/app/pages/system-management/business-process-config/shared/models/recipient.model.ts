import { StepModel } from './step.model';
import { UsersModel } from '../../../shared/models/user.model';

export class RecipientModel {
  id: string;
  busiProcStep: StepModel;
  recipient: UsersModel;
}

export class ActionRecipientModel {
  id: number;
  name : string;
  mail: string;
  authorize: number;
  last_login: string;
  last_logout : string;
}
