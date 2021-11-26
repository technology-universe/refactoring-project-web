export interface statisticPBDoc {
  timeType: string,
  year: number,
  quarter: number,
  month: number,
  fromDate: string,
  toDate: string,
  departmentCode: string,
  criteriaCode: string,
  admstrProcedCode: string,
}
export class AdmstrDocModel {
  code: string;
  name: string;
  admstrProcedSectorId: string;
  lgspId: string;
  syncStatus: string;
  syncDate: string;
  sectorName: string;
  admstrSectorLgspId: string;
  resolvedDate: string;
  attachedFile: any;
  id: string;
}
export class docDetail {
  constructor() {

  }
  admstrProced: any;
  receivedDate: string;
  returnedDate: string;
  completedDate: string;
  status: any;
  applicantName: string;
  receiptNumber: string;
  orgName: string;
  actType: any;
  address: string;
  formOfSubm: string;
  currProcStep: any;
  name:string;
}
export class department {
  code: string;
  name: string;
}
export class formOfSubm {
  code: string;
  id: string;
  name: string;
  objClass: string;
}
export class admstrProcedSector{
  code:string;
  name:string;
}