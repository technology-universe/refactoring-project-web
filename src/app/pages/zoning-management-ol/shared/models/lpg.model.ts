import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { StageModel } from '../models/stage.model';

export class LpgModel {
    id: string
    code: string
    stageCode: string
    attachedFile: string
    whNumOfNew: string
    whTotalCapacity: string
    whLandArea: string
    whCapital: string
    whNumOfPlanning: string
    fsNumOfNew: string
    fsLandArea: string
    fsCapital: string
    bfNumOfNew: string
    bfTotalCapacity: string
    bfLandArea: string
    bfCapital: string
    bfNumOfPlanning: string
    pfNumOfNew: string
    pfTotalCapacity: string
    pfLandArea: string
    pfCapital: string
    pfNumOfPlanning: string
    fcNumOfNew: string
    fcTotalCapacity: string
    fcLandArea: string
    fcCapital: string
    fcNumOfPlanning: string
    gsNumOfNew: string
    gsLandArea: string
    gsCapital: string
    gsRadius: string
    gsNumOfPeople: string
    gsDensity: string
    gsNumOfDestroy: string
    gsNumOfPlanning: string
    safeDistance: string
    isActive: string
    createdAt: string
    updatedAt: string
    stage: StageModel
}

export class LpgDetailModel {
    id: string
    code: string
    name: string
    districtCode: string
    wardCode: string
    address: string
    type: ObjTypeModel
    area: string
    tankCapacity: string
    managementRoles: string
    note: string
    createdAt: string
    updatedAt: string
    typeDetail: ObjTypeModel
    businessLPGCode: string
}

export class ObjTypeModel {
    id: string;
    createdAt: string;
    code: string
    name: string
    objClass: string
}