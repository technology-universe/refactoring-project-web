import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { StageModel } from '../models/stage.model';

export class MallModel {
    id: string
    code: string
    stageCode: string
    attachedFile: string
    numOfEtlMalls: string
    numOfDslMalls: string
    numOfUpgMalls: string
    numOfMallsCanPln: string
    totalMallsPln: string
    requiredArea: string
    costPlanning: string
    isActive: string
    stage: StageModel
    createdAt: string
    updatedAt: string
}

export class MallDetailModel {
    code: string
    name: string
    districtCode: string
    wardCode: string
    address: string
    area: string
    kind: ObjTypeModel
    managementRoles: string
    investor: string
    investment: string
    planningContent: string
    note: string
    mallCode: string
    typeDetail: ObjTypeModel
    id: string
    objectId: string
    createdAt: string
    updatedAt: string
}

export class ObjTypeModel {
    id: string;
    createdAt: string;
    code: string
    name: string
    objClass: string
}