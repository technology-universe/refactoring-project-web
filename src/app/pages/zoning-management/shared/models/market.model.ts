import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { StageModel } from '../models/stage.model';

export class MarketModel {
    id: string
    code: string
    stageCode: string
    attachedFile: string
    numOfEtlMark: string
    numOfDslMark: string
    numOfUpgMark: string
    numOfMarkCanPln: string
    totalMarkPln: string
    requiredArea: string
    costPlanning: string
    isActive: string
    stage: StageModel
    createdAt: string
    updatedAt: string
}

export class MarketDetailModel {
    code: string
    name: string
    districtCode: string
    wardCode: string
    address: string
    area: string
    kiot: string
    kind: ObjTypeModel
    type: ObjTypeModel
    managementRoles: string
    investor: string
    certificateLand: string
    purposeLand: string
    note: string
    marketsCode: string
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