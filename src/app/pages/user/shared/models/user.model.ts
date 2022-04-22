import { RoleModel } from "@shared/models/auth.model";

export class UpdateUserModel {
  appliedFields: string[];
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
  phone: string;
  address: string;
  birthday: string;
  gender: {
    code: string;
  };
  secondPhone: string;
}

export class ChangePassUserModel {
  password: string;
  newPassword: string;
}