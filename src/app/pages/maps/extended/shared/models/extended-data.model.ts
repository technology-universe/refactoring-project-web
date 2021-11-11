export class BaseEntModel {
    "code": string;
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

export class EconomicSectorModel {
  "code": string;
  "name": string;
  "level": string;
  "id": string;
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