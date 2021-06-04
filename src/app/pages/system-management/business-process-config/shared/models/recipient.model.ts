import { StepModel } from './step.model';
import { UsersModel } from '../../../shared/models/user.model';

export class RecipientModel {
  id: string;
  busiProcStep: StepModel;
  recipient: UsersModel;
}

export class ActionRecipientModel {
  busiProcStep: BusiProcStepModal;
  recipient: BusiProcStepModal;
}

export class BusiProcStepModal {
  id: string;
}