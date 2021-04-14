import { RoleModel } from "@app/shared/models/auth.model";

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

export class _UserModel {
  id: string;
  username : string;
  lastName : string;
  firstName : string;
  organization : string;
  role : RoleModel;
  imgUrl: string;
  phone: string;
  email: string;
  status: number;
  updatedAt: string;
  createdAt : string;
  statusUpdAt: string;
}