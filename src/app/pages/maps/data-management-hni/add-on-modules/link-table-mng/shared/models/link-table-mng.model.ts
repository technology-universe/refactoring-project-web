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