// case-number.model.ts
export interface CaseNumberModel {
  Id: any;
  MeetFirstTime: string;
  MeetManyTime: string;
}

// group-people.model.ts
export interface GroupPeopleModel {
  Id: any;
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
export interface MeetModel {
  Id: any;
  MeetType: MeetTypeModel;
  CaseNumber: CaseNumberModel;
  GroupPeople: GroupPeopleModel;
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
  Id: any;
  unit: UnitModel;
  Meets: MeetModel[];
}

// composite.model.ts
export interface CompositeModel {
  Id: any;
  Name: any;
  ReportFinishAt: any;
  ReportNumber: any;
  ReportStartAt: any;
  ReportTime: any;
  Results: ResultModel[];
}
export interface DataType {
  Name: any;
  ReportFinishAt: any;
  ReportNumber: any;
  ReportStartAt: any;
  ReportTime: any;
}
