// import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { StageModel } from '../models/stage.model';

export class MechMetalModel {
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

export class MechMetalDetailModel {
    id: string
    objectId: string
    code: string
    name: string
    districtCode: string
    wardCode: string
    address: string
    quantity: string
    typeOfMechanical: ObjTypeModel
    typeOfMetallurgical: ObjTypeModel
    mechanicalAndMetallurgicalCode: string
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