import { StageModel } from '../models/stage.model';

export class IndustrialParkModel {
    id: string
    createdAt: string
    code: string
    stageCode: string
    attachedFile: string
    numOfNewIndPark: string
    accOfIndPark: string
    accOfIndParkLandArea: string
    fillRate: string
    priIndustry: string
    maxArea: string
    maxAreaAftExp: string
    numOfNewIndParkExp: string
    numOfUpgIndPark: string
    siteCpstCost: string
    infIvmCost: string
    infIvmCostOutSide: string
    upgIndParkCost: string
    updatedAt: string
    isActive: string
    stage:StageModel
}