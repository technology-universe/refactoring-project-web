import {
  ObjTypeModel,
  DistrictModel,
  WardModel,
} from '@app/shared/models/main.model';

export class CertificateModel {
  admstrProcedId: string;
  code: string;
  decription: string;
  id: string;
  name: string;
  fileURL: string;
}

export class BPCertModel {
  businessCode: string;
  certType: ObjTypeModel;
  certNumber: string;
  certAuthority: string;
  certIssuedDate: string;
  certExpDate: string;
  actType: ObjTypeModel;
  active: ObjTypeModel;
  status: ObjTypeModel;
  statusUpdAt: string;
  createdAt: string;
  updatedAt: string;
  id: string;
  name: string;
  abbrName: string;
  address: string;
  phoneNumber: string;
  email: string;
  legalRep: string;
  district: DistrictModel;
  ward: WardModel;
}

export class FilterCertificateModel {
  certType: string;
  actType: string;
  active: string;
  status: string;
}

export class FilterLicenseHistoryModel {
  business: string;
  department: string;
  objClass: string;
  actType: string;
  admstrProced: string;
  certTypeCode: string;
}

export class fileUpload {
  downloadFileURI: string;
  fileName: string;
  fileSize: number;
}
