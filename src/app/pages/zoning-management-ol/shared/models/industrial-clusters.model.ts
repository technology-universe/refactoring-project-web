import { StageModel } from '../models/stage.model';

export class IndustrialClustersModel {
    id: string
    createdAt: string
    code: string
    stageCode: string
    attachedFile: string
    numOfNewIndClt: string
    accOfIndClt: string
    accOfIndCltLandArea: string
    fillRate: string
    priIndustry: string
    maxArea: string
    maxAreaAftExp: string
    numOfNewIndCltExp: string
    numOfUpgIndClt: string
    siteCpstCost: string
    infIvmCost: string
    infIvmCostOutSide: string
    upgIndCltCost: string
    updatedAt: string
    isActive: string
    stage:StageModel
}