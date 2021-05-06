import { RoleModel } from "@shared/models/auth.model";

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
  gender: string;
  status: number;
  updatedAt: string;
  statusUpdAt: string;
  createdAt: string;
  avatarUrl: string;
  role: RoleModel;
  department: RoleModel;
  position: RoleModel;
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
  gender: string;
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
}

export class UpdateUserModel {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  secondPhone: string;
  address: string;
  birthday: string;
  gender: string;
  avatarUrl: string;
  department: {
    code: string
  };
  position: {
    code: string
  };
}

export class UserModel {
  id: number;
  name : string;
  username : string;
  password : string;
  organization : string;
  authorize : number;
  last_updated: string;
  created_date : string;
  img_url: string;
  phone: string;
  mail: string;
}