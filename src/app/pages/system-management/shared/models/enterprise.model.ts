export class EnterpriseModel {
  constructor() {
  }
  id: string;
  userId: string;
  objClassCode: string;
  objClassSubCode?: string;
  objClassName: string;
  businessCode: string;
  accept: string;
}

export class AcceptEnterpriseModel {
  constructor() {
  }
  userId: string;
  objClassCode: string;
  objClassSubCode?: string;
  businessCode: string;
  accept: string;
}
