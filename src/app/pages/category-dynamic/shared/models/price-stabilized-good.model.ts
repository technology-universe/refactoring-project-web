import { UnitModel } from "./unit.model";

export class PriceStabilizedGoodModel {
    id: string;
    code: string
    name: string
    unit: UnitModel
    parent: PriceStabilizedGoodModel
    lgspId: string
    syncStatus: string
    syncDate: string
}