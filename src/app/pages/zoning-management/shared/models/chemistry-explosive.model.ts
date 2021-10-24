// import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { StageModel } from '../models/stage.model';

export class ChemistryExplosiveModel {
    id: string
    code: string
    stageCode: string
    attachedFile: string    
    numOfPlanning: string
    isActive: string
    stage: StageModel
    createdAt: string
    updatedAt: string
}

export class ChemistryExplosiveDetailModel {
    id: string
    objectId: string
    code: string
    name: string
    districtCode: string
    wardCode: string
    address: string
    power: string
    typeOfStation: ObjTypeModel
    typeOfEnergy: ObjTypeModel
    electricityAndEnergyCode: string
    createdAt: string
    updatedAt: string
}

export class ObjTypeModel {
    id: string
    createdAt: string
    code: string
    name: string
    objClass: string
}