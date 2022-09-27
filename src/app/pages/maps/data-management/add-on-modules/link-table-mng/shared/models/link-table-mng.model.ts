import { ObjTypeModel } from "@app/shared/models/main.model";

export class ChemicalEntDetailModel {
  tradeName: string;
  tradeCode: string;
  productBusinessScale: string;
  chemicalDangers: ChemicalDangerModel;
  purposeOperation: ObjTypeModel;
}

export class ChemicalDangerModel {
  cas: string;
  name: string;
  chemicalFormula: string;
  content: number;
}

export class PetrolStationEqptModel {
  businessCode: string;
  type: TypeModel;
  kind: KindModel;
  number: string;
  createdAt: string;
  updatedAt: string;
  id: string;
}

class TypeModel {
  code: string;
  name: string;
  objClass: string;
  id: string;
}

class KindModel {
  code: string;
  name: string;
  objClass: string;
  parentCode: string;
  id: string;
}
