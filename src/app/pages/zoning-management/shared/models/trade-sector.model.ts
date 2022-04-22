import { StageModel } from '../models/stage.model';

export class TradeSectorModel {
    id: string
    code: string
    stageCode: string
    attachedFile: string
    avgGrowOfMRAT: string
    revOfMRAT: string
    avgGrowOfExp: string
    revOfExp: string
    revOfImp: string
    note: string
    isActive: string
    stage: StageModel
    createdAt: string
    updatedAt: string
    devByZone : string
    devByMarket : string
    devByEco : string
    devEcom : string
    devMarket : string
    devPetrol : string
    devExElement : string
    devSupportIns : string
    devWithIns : string
    devWithPlainning : string
    devWithTourist : string
    devInfrastructure : string
    capitalAndLand : string
    otherContent : string
	numOfPlanning: string
}

export class TradeSectorDetailModel {
    id: string
    objectId: string
    code: string
    name: string
    districtCode: string
    wardCode: string
    address: string
    power: string
    tradeSectorCode: string
    createdAt: string
    updatedAt: string
}
