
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
export class Attachment {
  document: { name: string };
  type: { name: string }
  id: string;
  name: string;
  numberOfOriginal: string;
  numberOfNotarize: string;
  numberOfPhotocopy: string;
  fileName: string;
  fileURL: string;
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
  id: string;
  code: string;
  admstrProced: admstrProced;
  receivedDate: string;
  returnedDate: string;
  completedDate: string;
  status: any;
  applicantName: string;
  receiptNumber: string;
  orgName: string;
  actType: any;
  address: string;
  formOfSubm: any;
  currProcStep: any;
  name: string;
  dataLog: any;
  email: string;
  phoneNumber: string;
  result: { code: string, name: string }
  businessCode: string;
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
export class admstrProcedSector {
  code: string;
  name: string;
}
export class listStepDoc {
  admstrProced: { code: string, name: string, };
  admstrProcedSector: any;
  baseStep: { code: string, name: string, seqNum: number, id: string };
  handlingTime: number;
  id: string;
  name: string;
  upcExpWarningTime: number;
  dataLog: any;
}
export class listStepDocLog {
  assignedAt: string
  assignedNote: string
  assignee: { firstName: string, lastName: string, username: string, email: string, id: string }
  assigner: { firstName: string, lastName: string, username: string, email: string, id: string }
  completedAt: string
  createdAt: string
  document: { code: string, name: string, id: string }
  id: string
  note: string
  result: string
  status: { code: string, name: string, objClass: string }
  statusUpdAt: string
  updatedAt: string
  currProcStep: any;
}
export class Criteria {
  admstrProcedSector: any;
  appraisalType: any;
  id: string;
  name: string;
  parent: { id: string, name: string };
}
export class admstrProcedCriteria {
  admstrProced: { code: string, name: string, admstrProcedSectorId: string, id: string }
  criteria: Criteria;
  id: string;
  mapDoc: DocCriteria;
}
export class Assignee {
  avatarUrl: string;
  department: { code: string, name: string, id: string }
  email: string;
  firstName: string;
  gender: string;
  id: string;
  lastName: string;
  phone: string;
  position: {
    code: string,
    id: string,
    name: string,
  }
  sub1: string;
  sub2: string;
}

export class Assign {
    Assign?:
    {
      documentId: string,
      nextProcStepLinkId: string
    }[];
    assignDocs?: any[];
  assigneeId?: string;
  assignedAt?: string;
  assignedNote?: string;
  status?: string;
  promotionResultCode?: string;
}
export class AssignHandleViolation {
  AssignHandleViolations?:
    {
      documentId: string,
      nextProcStepLinkId: string
    }[];
    assignDocs?: any[];
  assigneeId?: string;
  assignedAt?: string;
  assignedNote?: string;
  status?: string;
}
export class AssignLetter {
  assignLetters?:
  {
    documentId: string,
    nextProcStepLinkId: string
  }[];
  assignDocs?: any[];
assigneeId?: string;
assignedAt?: string;
assignedNote?: string;
status?: string;
}
export class DocCriteria {
  value: string;
  result: { code: string, name: string };
  content: string;
  document: { id: string };
  criteria: { id: string };
  id: string;
}
export class AppraisalResult {
  code: string;
  id: string;
  name: string;
  objClass: string;
}
export class admstrProced {
  admstrProcedSectorId?: string;
  documentId?: string;
  code?: string;
  id?: string;
  name?: string;
  objClassCodeITD?: string;
  objClassSubCodeITD?: string;
}
export class ShapeModel {
  constructor() {
  }
  type: string;
  distWard: any;
  coord: any
}
export class ShapeModelPoint {
  constructor() {
  }
  type: string;
  coordinates: any;
}
export class statisticProcStep {
  statistic: { code: string, value: number }[]
  structure: { statuses: { code: string, name: string, value: number }[] }
}
export class fileAttach {
  document: {
    name: string
  };
  type: {
    name: string
  };
  id: string;
  fileName: string;
  fileURL: string;
}

export class PbDocument {
  assignedAt: string
  assignedNote: string
  assignee: { firstName: string, lastName: string, username: string, email: string, id: string }
  assigner: { firstName: string, lastName: string, username: string, email: string, id: string }
  createdAt: string
  document: { code: string, name: string, id: string, admstrProced: admstrProced }
  id: string
  status: { code: string, name: string, objClass: string }
  nextProcStepLinks: { id: string, name: string }[]
}
export class nextProcStepLinks {
  id: string;
  name: string;
}

export class assignLetters {
  documentId: string;
  nextProcStepLinkId: string;
}
export class assignDocs {
  documentId: string;
  nextProcStepLinkId: string;
}
export class eformData {
  document: {
    id: string
  };
  procStepEFormDetail: {
    id: string
  };
  value: string
}

export class ActType {
  code: string;
  id: string;
  name: string;
  objClass: string;
  show: string;
}
export class DocType {
  code: string;
  id: string;
  name: string;
  objClass: string;
  show: string;
}

export class DocAssginee {
  firstName: string;
  lastName: string;
  name: string;
  gender: {
    code: string;
    name: string;
    id: string;
  };
  birthday: string;
  username: string;
  phone: string;
  email: string;
  role: {
    code: string;
    name: string;
    id: string;
  };
  position: {
    code: string;
    name: string;
    id: string;
  };
  department: {
    id: string;
    code: string;
    name: string;
  };
  address: string;
  status: {
    code: string;
    name: string;
    objClass: string;
    styleUI: string;
  };
  statusUpdAt: string;
  createdAt: string;
  updatedAt: string;
  id: string;
}
