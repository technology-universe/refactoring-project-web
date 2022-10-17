import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { StageModel } from '../models/stage.model';

export class SupermarketModel {
    id: string
    code: string
    stageCode: string
    attachedFile: string
    numOfEtlSupMark: string
    numOfDslSupMark: string
    numOfUpgSupMark: string
    numOfSupMarkCanPln: string
    totalSupMarkPln: string
    requiredArea: string
    costPlanning: string
    isActive: string
    stage: StageModel
    createdAt: string
    updatedAt: string
}

export class SupermarketDetailModel {
    code: string
    name: string
    districtCode: string
    wardCode: string
    address: string
    area: string
    kind: ObjTypeModel
    type: ObjTypeModel
    managementRoles: string
    investor: string
    note: string
    superMarketCode: string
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