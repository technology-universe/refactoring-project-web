import { RoleModel } from "@shared/models/auth.model";
import { EnterpriseModel } from "./enterprise.model";
import { ProvinceModel } from "@app/pages/category/shared/models/administrative-unit.model";

export class UsersModel {
  constructor() {
  }
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  secondPhone: string;
  address: string;
  birthday: string;
  gender: RoleModel;
  status: RoleModel;
  updatedAt: string;
  statusUpdAt: string;
  createdAt: string;
  avatarUrl: string;
  role: RoleModel;
  department: RoleModel;
  position: RoleModel;
  enterprise?: EnterpriseModel;
  restrictStatus?: UserNotifyTypeModel;
  domainId?: string;
}

export class CreateUserModel {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  secondPhone: string;
  address: string;
  birthday: string;
  gender:  {
    code: string
  };
  avatarUrl: string;
  role: {
    code: string
  };
  department: {
    code: string
  };
  position: {
    code: string
  };
  status: {
    code: string
  };
  domainId?: string;
}

export class UpdateUserModel {
  appliedFields: string[];
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  secondPhone: string;
  address: string;
  birthday: string;
  gender:  {
    code: string
  };
  avatarUrl: string;
  department: {
    code: string
  };
  position: {
    code: string
  };
  domainId?: string;
}

export interface UserNotifyTypeModel {
  code: string,
  name: string,
  objClass: string,
}