import { EconomicSectorModel } from "./economic-sector.model";

export class SupportIndustryModel {
    id: string;
    code: string
    name: string
    parent: SupportIndustryModel
    economicSector: EconomicSectorModel
}