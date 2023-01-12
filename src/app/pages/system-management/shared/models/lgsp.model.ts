import { RoleModel } from "@shared/models/auth.model";
import { EnterpriseModel } from "./enterprise.model";

export class LGSPsModel {
  constructor() {
  }
  stt:number;
  id: string;
  code: string;
  name: string;
  startDate: string;
  expiredDate: string;
  limitRequest: string;
  ip: string;
  provinceCode: string;
  note: string;
  createdAt: string;
  updatedAt: string;
  statusCode: string;
}

export class CreateLGSPModel {
  code: string;
  name: string;
  startDate: string;
  expiredDate: string;
  limitRequest: string;
  ip: string;
  provinceCode: string;
  note: string;
  status: {
    code:string;
  };
}

export class UpdateLGSPModel {
  appliedFields: string[];
  code: string;
  name: string;
  startDate: string;
  expiredDate: string;
  limitRequest: string;
  ip: string;
  provinceCode: string;
  note: string;
  status: {
    code:string;
  };
}