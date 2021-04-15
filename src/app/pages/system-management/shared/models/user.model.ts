import { RoleModel } from "@shared/models/auth.model";

export class UsersModel {
  constructor() {
  }
  birthday: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  gender: string;
  role: RoleModel;
  updatedAt: string;
  status: number;
  statusUpdAt: string;
  id: string;
  createdAt: string;
  unit: RoleModel;
  position: RoleModel;
  avatarUrl: string;
  phone: string;
  secondPhone: string;
  address: string;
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