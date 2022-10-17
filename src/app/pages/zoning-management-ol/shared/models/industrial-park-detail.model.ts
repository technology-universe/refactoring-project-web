import { StageModel } from '../models/stage.model';

export class IndustrialParkDetailModel {
    id: string
    code: string
	name: string
    districtCode: string
    wardCode: string
    address: string
    area: string
    totalInvestment: string
    siteCpstCost: string
    infIvmCost: string
    managementModel: string
    curLandUseStt: string
    investmentFunds: string
    // economicSectors: string
    note: string
    createdAt: string
    updatedAt: string
    industrialParksCode: string
    type: ObjTypeModel
    industrialParksDetailType: string
}

export class ObjTypeModel {
    id: string;
    createdAt: string;
    code: string
    name: string
    objClass: string
}