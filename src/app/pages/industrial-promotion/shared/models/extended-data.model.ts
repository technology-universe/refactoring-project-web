import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { ShapeModel } from '@app/shared/models/global.model';
import {  EconomicSectorModel } from '@app/shared/models/main.model';

export class ObjFieldModel {
  allowShare: number;
  allowStatistic?: number;
  value?: any;
  code: string;
  createdAt: string;
  dataType: string;
  id: string;
  name: string;
  nameEn: string;
  objClassCode: string;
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

export class SailorManageModel {
  "id": string;
  "name": string;
  "code": string;
  "businessCode": string;
  "address": string;
  "objectId": string;
  "certAuthority": string;
  "certIssuedDate": string;
  "certPlace": string;
  "certExpDate": string;
}

export class ArtistManageModel {
  "id": string;
  "name": string;
  "code": string;
  "businessCode": string;
  "address": string;
  "objectId": string;
  "certAuthority": string;
  "certIssuedDate": string;
  "certPlace": string;
  "certExpDate": string;
}

export class PriceManageModel {
  "id": string;
  "name": string;
  "note": string;
  "productName": string;
  "priceType": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "address": string;
  "priceClassification": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "unit": {
    "code": string;
    "name": string;
    "id": string;
  };
  "description": string;
  "currentPrice": string;
  "newPrice": string;
  "priceChange": string;
  "percentChange": string;
  "receivedDate": string;
  "phone": string;
}

export class TechComplianceManageModel {
  "id": string;
  "businessName": string;
  "phone": string;
  "address": string;
  "productType": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "publicationCode": string;
  "activeType": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "publicationNumber": string;
  "notificationNumber": string;
  "notificationDate": string;
  "publicationDate": string;
  "email": string;
  "code": string;
  "entryDate": string;
  "fax": string;
  "productQuantity": string;
  "note": string;
  "appliedStandards": string;
  "unit": string;
  "taxCode": string;
}
export class SampleContractManageModel {
  "id": string;
  "businessName": string;
  "note": string;
  "projectName": string;
  "contractType": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "address": string;
  "issueType": {
    "code": string;
    "name": string;
    "objClass": string;
    "id": string;
  };
  "number": string;
  "legalRepresentative": string;
  "issueDate": string;
  "phone": string;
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
  typeSectorCode: string;
  mainSectorCode: string;
  supportIndustryId: string;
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

//#region
export class AgriIndFacilityModel {
  createdAt: string;
  updatedAt: string;
  id: string;
  objectId: number;
  code: string;
  name: string;
  address: string;
  phoneNumber: string;
  phoneNumber2: string;
  email: string;
  note: string;
  status: {
    code: string;
    name: string;
    objClass: string;
    styleUI: string
  };
  statusCode: string;
  statusName: string;
  statusUpdAt: string;
  ward: {
    id: string;
    code: string;
    name: string;
    nameEn: string;
  };
  district: {
    id: string;
    code: string;
    name: string;
    nameEn: string;
  };
  shape: ShapeModel;
  economicSectors: object;
  legalRep: string;
  certStatus: {
    id: string;
    createdAt: string;
    updatedAt: string;
    code: string;
    name: string;
    objClass: string;
    parentCode: string
  };
  certNumber: string;
  certAuthority: string;
  certIssuedDate: string;
  certExpDate: string;
  website: string;
  files: FilesUploadModelV2[];
}


export class AgriProductManageModel {
  createdAt: string;
  updatedAt: string;
  status: number;
  statusUpdAt: string;
  id: string;
  code: string;
  product: string;
  productCode: string;
  yearCert: string;
  levelCertification: {
    id: string;
    createdAt: string;
    updatedAt: string;
    code: string;
    name: string;
    objClass: string;
    parentCode: string
  };
  certifications: any[];
  levelCertificationCode: string;
  levelCertificationName: string;
  catogory: {
    id: string;
    createdAt: string;
    updatedAt: string;
    code: string;
    name: string;
    objClass: string;
    parentCode: string
  };
  catogoryCode: string;
  catogoryName: string;
  locality: {
    id: string;
    createdAt: string;
    updatedAt: string;
    code: string;
    name: string;
    nameEn: string;
    level: string;
    province: {
      id: string;
      createdAt: string;
      updatedAt: string;
      code: string;
      name: string;
      nameEn: string;
      level: string;
      lgspId: string;
      syncStatus: string;
      syncDate: string
    };
    lgspId: string;
    syncStatus: string;
    syncDate: string
  };
  localityCode: string;
  localityName: string;
  level: {
    id: string;
    createdAt: string;
    updatedAt: string;
    code: string;
    name: string;
    objClass: string;
    parentCode: string
  };
  levelCode: string;
  levelName: string;
  yearVote: string;
  numVote: {
    id: string;
    createdAt: string;
    updatedAt: string;
    code: string;
    name: string;
    objClass: string;
    parentCode: string
  };
  numVoteCode: string;
  numVoteName: string;
  effectiveTime: string;
  note: string;
  files: FilesUploadModelV2[];
  avatarUrl: string;
}

export class AgriFundManageModel {
  createdAt: string;
  updatedAt: string;
  status: number;
  statusUpdAt: string;
  code: string;
  year: string;
  id: string;
  content: string
}

export class IndustrialClusterEnt {
  entCode: string;
  taxCode: string;
  industryName: string;
  economicSectors: EconomicSectorModel[];
  revenue: string;
  amtForStateBudget: string;
  humanResources: string;
  aveIncomeOfWorker: string;
  currLogId: string;
  product: string;
  censorshipStatus: {
    code: string;
    name: string;
    objClass: string;
    styleUI: string;
  };
  area: string;
  projectStatus: {
      code: string;
      name: string;
      objClass: string;
      show: string;
      id: string;
  };
  contact: string;
  investmentFund: {
    code: string;
    name: string;
    objClass: string;
    show: string;
    id: string;
  };
  totalInvestment: string;
  landAreaOutCluster: string;
  leasedLandArea: string;
  consumptionMarket: string;
  quantity: string;
  ward: WardModel;
  district: DistrictModel;
  shape: ShapeModel
  id: string;
  code: string;
  name: string;
  address: string;
  phoneNumber: string;
  email: string;
  status: {
    code: string;
    name: string;
    objClass: string;
    styleUI: string;
  };
  createdAt: string;
  updatedAt: string;
}
