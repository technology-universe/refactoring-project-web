import { ObjTypeModel } from "@app/shared/models/main.model";

export class CommodityMarketModel {
    id: string;
    code: string
    name: string
    type: ObjTypeModel
    parent: CommodityMarketModel
}