export class EnterpriseModel {
  constructor() {
  }
  id: string;
  userId: string;
  objClassCode: string;
  objClassSubCode?: string;
  objClassName: string;
  code: string;
  parentCode: string;
  accept: string;
}

export class AcceptEnterpriseModel {
  constructor() {
  }
  userId: string;
  objClassCode: string;
  objClassSubCode?: string;
  code: string;
  parentCode: string;
  accept: string;
  message?: string;
}

export class EnterpriseDataModel {
  constructor() {
  }
  name: string;
  entCode: string;
}