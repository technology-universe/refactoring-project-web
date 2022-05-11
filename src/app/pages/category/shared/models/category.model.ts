import { ObjTypeModel } from "@app/shared/models/layerlist.model";

export class CategoryMenuModel {
    id: number;
    name: string;
    url: string;
    category: string;
}

export class MenuModel {
    id: string;
    data: CategoryMenuModel[];
}

export class ChemistryModel {
    id: string
    name: string
    nameEn: string
    hs: string
    cas: string
    chemicalFormula: string
    type: ObjTypeModel
}

export class ImportExcelResultModel {
    data: any;   
    totalElements: number;   
    totalFail: number;
    totalSuccess: number;
}