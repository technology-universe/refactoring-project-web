import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { StageModel } from '../models/stage.model';

export class PetrolModel {
    id: string
    code: string
    stageCode: string
    attachedFile: string
    outOfRanProDis: string
    pointViewObsDis: string
    crowPlaDis: string
    famPlaDis: string
    disBet2Store: string
    roofHeight: string
    numOfNewStore: string
    numOfNewStorage: string
    totalNewStorageCap: string
    isActive: string
    stage: StageModel
    createdAt: string
    updatedAt: string
}

export class PetrolDetailModel {
    id: string
    code: string
    name: string
    districtCode: string
    wardCode: string
    address: string
    usingLandPurpose: string
    area: string
    storageCapacity: string
    managementRoles: string
    note: string
    petrolsCode: string
    typeDetail: ObjTypeModel
    objectId: string
    createdAt: string
    updatedAt: string
    kind: ObjTypeModel
}

export class ObjTypeModel {
    id: string;
    createdAt: string;
    code: string
    name: string
    objClass: string
}