import { ProcStepModel, AdmstrProcedSectorModel, AdmstrProcedModel } from "./bp.model";
import { RegexType } from '@shared/enums/auto-form-regex.enum';

export class ProcStepReportFormModel {
  procStep: ProcStepModel;
  admstrProcedSector: AdmstrProcedSectorModel;
  admstrProced: AdmstrProcedModel;
  name: string;
  description: string;
  fileTemplateURL: string;
  id: string;
}

export class ProcStepReportFormDetailModel {
	"procStepEForm": ProcStepReportFormModel;
  "inputDataType": string;
  "inputMinSize": number;
  "inputMaxSize": number;
  "inputMinValue": number;
  "inputMaxValue": number;
  "inputValidateRegex": string;
  "inputIdFieldParent": string;
  "inputRequired": string;
  "inputComponentUI": string;
  "inputNote": string;
  "inputNameOnFile": string;
  "id": string;
  "inputDataSourceType": string;
  "inputDataSourceApi": string;
  "inputDataSourceCode": string;
  "inputDataSourceApiL1": string;
  "inputDataSourceCodeL1": string;
  "inputDataSourceCustom": string[];
  value?: string;
}

export class ReportFormDataTypeModel {
  name: string;
  code: string;
  componentUi: string;
  validateRegex: RegexType;  
  draggable: boolean;
  classIcon: string;
  dataTypeCode: string;
  componentUiCode: string;
}

export class ReportFormFieldsModel {
  allowShare: number;
  allowStatistic?: number;
  value?: any;
  code: string;
  createdAt: string;
  dataType: string;
  type: string;
  id: string;
  name: string;
  nameEn: string;
  objClassCode: string;
  objClassSubCode: string;
  apiURL: string;
  apiUrl: string;
  componentUI: string;
  componentUi: string;
  seqNum: number;
  seqNumber: string;
  idFieldParent: string;
  required: number;
  parentCode: string;
  parentCondition: string;
  preventEdit?: number;
  minSize?: number;
  maxSize?: number;
  minValue?: string;
  maxValue?: string;
  validateRegex?: string;
  extra: string;
  inputField: ProcStepReportFormDetailModel;
  dataSourceType: string;
  dataSourceCode: string;
  dataSourceApiL1: string;
  dataSourceCodeL1: string;
  dataSourceCustom: string;
  fieldSize: number;
  note: string;
  regex: string;
}