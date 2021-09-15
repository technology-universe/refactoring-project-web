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
  appliedFields: string[];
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