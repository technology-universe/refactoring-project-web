import { EconomicSectorModel } from '@app/shared/models/main.model';

export class ObjFieldModel {
  allowShare: number; ​​
  allowStatistic?: number;
  value?: any;
  ​​​code: string;
  createdAt: string;
  dataType: string;​​
  id: string;​​
  name: string; ​​
  nameEn: string;  ​​
  objClassCode: string;  ​​
  objClassSubCode: string;
  apiURL: string;
  componentUI: string;
  seqNum: number;
  required: number;
}

export class BaseEntModel {
    "code": string;
    "businessCode": string;
    "name": string;
    "economicSectors": EconomicSectorModel[];
    "district": {
      "code": string;
      "name": string;
      "id": string;
    };
    "objClass": {
      "code": string;
      "subCode": string;
      "name": string;
      "nameEn": string;
    };
    "shapeCoords": string;
    "id": string;
    "address": string;
    "status": string;
    "statusUpdAt": string;
    "createdAt": string;
    "updatedAt": string;
}

export class SupportedDomesticModel {
    "id": string;
    "code": string;
    "phoneNumber": string;
    "website": string;
    "email": string;
    "note": string;
    "businessType": {
      "code": string;
      "name": string;
      "objClass": string;
      "id": string;
    };
    "product": {
      "code": string;
      "name": string;
      "objClass": string;
      "id": string;
    };
    "distSystem": string;
    "qualityStandards": string;
    "majorMarket": {
      "code": string;
      "name": string;
      "objClass": string;
      "id": string;
    };
    "status": number;
    "statusUpdAt": string;
    "createdAt": string;
    "updatedAt": string;
}

export class SupportedForeignModel {
  "id": string;
  "code": string;
  "name": string;
  "address": string;
  "phoneNumber": string;
  "website": string;
  "email": string;
  "note": string;
  "businessType": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "product": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "qualityStandards": string;
  "supportContent": string;
  "distSystem": string;
  "majorMarket": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "status": number;
  "statusUpdAt": string;
  "createdAt": string;
  "updatedAt": string;
}

export class CapacityManagDomesticModel {
    id: string;
    code: string;
    outputYear: number;
    exportTurnover: number;
    year: number;
    status: number;
    statusUpdAt: string;
    createdAt: string;
    updatedAt: string;
}

export class FairsEvtDomesticModel {
  "id": string;
  "name": string;
  "code": string;
  "extent": string;
  "phoneNumber": string;
  "website": string;
  "email": string;
  "place": string;
  "startingDate": string;
  "hostOrganization": string;
  "unitOrganization": string;
  "level": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "address": string;
  "product": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "entParticipates": BaseEntModel[];
  "numOfEntParticipate": string;
  "entParticipateListCode": string;
  "participateSupplier": string;
  "smktOrDistParticipateList": string;
  "status": number;
}

export class FairsEvtForeignModel {
  "id": string;
  "name": string;
  "code": string;
  "organization": string;
  "address": string;
  "subject": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "participatebusinesses": BaseEntModel[];
  "status": number;
  "subjectCode": string;
  "subjectName": string;
  "startingDate": string;
  "place": string;
  "extent": string;
  "numStalls": string;
  "numOfEntParticipate": string;
  "participateSupplier": string;
  "participatbusinessList": string[];
  "participatebusinessesCodes": string;
  "note": string;
}

//#region Enterprise DPI
export class EnterpriseDpiModel {
  "createdAt": string;
  "updatedAt": string;
  "name": string;
  "address": string;
  "code": string;
  "id": string;
  "objectId": number;
  "phoneNumber": string;
  "phoneNumber2": string;
  "email": string;
  "note": string;
  "status": string;
  "statusUpdAt": string;
  "statusName": string;
  "economicSectors": EconomicSectorModel[];
  "legalRep": string;
  "abbrName": string;
  "charterCapital": number;
  "mainSector": MainSectorModel;
  "enterpriseStatus": number;
  "establishYear": string;
  "registrationChange": string;
  "groupLevel2": EconomicSectorModel;
  "groupLevel1": EconomicSectorModel;
  "type": TypeModel;
  "enterpriseType": TypeModel;
  "numberOfLabor": number;
}

export class FilterEntDPIModel {
  minCharterCapital: number; 
  maxCharterCapital: number;
  typeCode: string; 
  nationalityCode: string;
  mainSectorCode: string;                         
  group1: string; 
  group2: string;
}

export class MainSectorModel {
  "id": string;
  "createdAt": string;
  "updatedAt": string;
  "code": string;
  "name": string;
  "show": string;
  "parentCode": string;
  "parentId": string;
  "level": string;
  "lgspId": string;
  "syncStatus": string;
  "syncDate": string;
  "parent": {
    "id": string;
    "createdAt": string;
    "updatedAt": string;
    "code": string;
    "name": string;
    "show": string;
    "parentCode": string;
    "parentId": string;
    "level": string;
    "lgspId": string;
    "syncStatus": string;
    "syncDate": string;
    "childCount": number;
  };
  "childCount": number;
}

export class TypeModel {
  "id": string;
  "createdAt": string;
  "updatedAt": string;
  "code": string;
  "name": string;
  "objClass": string;
}

export class UpdateEntDPIModel {
  note?: string;
  groupLevel1?: {
    code: string;
  };
  groupLevel2?: {
    code: string;
  }
}
//#endregion