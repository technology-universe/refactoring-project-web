import { ProcStepModel, AdmstrProcedSectorModel, AdmstrProcedModel } from "./bp.model";
import { RegexType } from '@shared/enums/auto-form-regex.enum';

export class ProcStepEFormModel {
  procStep: ProcStepModel;
  admstrProcedSector: AdmstrProcedSectorModel;
  admstrProced: AdmstrProcedModel;
  name: string;
  description: string;
  fileTemplateURL: string;
  id: string;
}

export class ProcStepEFormDetailModel {
	"procStepEForm": ProcStepEFormModel;
  "inputDataType": string;
  "inputMinSize": number;
  "inputMaxSize": number;
  "inputMinValue": number;
  "inputMaxValue": number;
  "inputValidateRegex": string;
  "inputRequired": string;
  "inputComponentUI": string;
  "inputNote": string;
  "inputNameOnFile": string;
  "id": string;
  value?: string;
}

export class EFormDataTypeModel {
  name: string;
  code: string;
  componentUi: string;
  validateRegex: RegexType;
}