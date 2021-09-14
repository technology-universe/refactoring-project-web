export class UpdateUserModel {
  appliedFields: string[];
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
  phone: string;
  address: string;
  birthday: string;
  gender: string;
  secondPhone: string;
}

export class ChangePassUserModel {
  password: string;
  newPassword: string;
}