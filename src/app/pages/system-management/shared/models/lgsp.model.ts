import { RoleModel } from "@shared/models/auth.model";
import { EnterpriseModel } from "./enterprise.model";

export class LGSPsModel {
  constructor() {
  }
  stt:number;
  id: string;
  code: string;
  name: string;
  email:string;
  startDate: string;
  expiredDate: string;
  limitRequest: string;
  ip: string;
  provinceCode: string;
  note: string;
  createdAt: string;
  updatedAt: string;
  status: {
    code:string;
  };
  type:{
    code:string;
  };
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
  type:{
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
  type:{
    code:string;
  };
}

export class LgspPermissionModel {
  ​​  ​id: string
    allowCreate: number
    allowDelete: number
    ​​​allowUpdate: number
    ​​​allowView: number
    allowApprove: number
    ​​​createdAt: string
    objClass: ObjClassModel
    thirdParty: LGSPsModel
    ​​​updatedAt: string
  }
  
  export class ObjClassModel {
    ​​​code: string;
    subCode: string;
    createdAt: string;
    funcModuleCode: string;
    hasPerm: number; ​​
    hasShape: number;  ​​
    iconUrl: string;  ​​
    id: string;​​
    layerUrl: string;  ​​
    name: string; ​​
    nameEn: string;  ​​
    shapeType: string;  ​​
  }

  export class LgspPermissionUpdateCreate{
    thirdParty: {
      id: string
    };
    objClass: {
      id: string
    };
    allowView: number
    allowCreate: number
    allowDelete: number
    ​​​allowUpdate: number
    allowApprove: number
  }
  
