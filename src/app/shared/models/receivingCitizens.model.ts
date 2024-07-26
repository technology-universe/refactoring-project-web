// case-number.model.ts
export interface CaseNumberModel {
  MeetFirstTime: string;
  MeetManyTime: string;
}

// group-people.model.ts
export interface GroupPeopleModel {
  MeetFirstTime: string;
  MeetManyTime: string;
  NumberGroupMeet: string;
  NumberPeopleMeet: string;
}

// meet-type.model.ts
export interface MeetTypeModel {
  code: string;
  objClass: string;
}

// case-number-reference.model.ts
export interface CaseNumberReferenceModel {
  id: any;
}

// group-people-reference.model.ts
export interface GroupPeopleReferenceModel {
  id: any;
}
export interface MeetReferenceModel {
  id: any;
}
export interface ResultReferenceModel {
  id: any;
}
// meet.model.ts
export interface MeetModel {
  MeetType: MeetTypeModel;
  CaseNumber: CaseNumberReferenceModel;
  GroupPeople: GroupPeopleReferenceModel;
  NumberMeet: string;
  NumberPeopleMeet: string;
  NumberPeriodsMeet: string;
}

// unit.model.ts
export interface UnitModel {
  code: string;
  objClass: string;
}

// result.model.ts
export interface ResultModel {
  unit: UnitModel;
  Meets: MeetReferenceModel[];
}

// composite.model.ts
export interface CompositeModel {
  Name: any;
  ReportFinishAt: any;
  ReportNumber: any;
  ReportStartAt: any;
  ReportTime: any;
  Results: ResultReferenceModel[];
}
export interface DataType {
  Name: any;
  ReportFinishAt: any;
  ReportNumber: any;
  ReportStartAt: any;
  ReportTime: any;
}
