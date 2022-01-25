import { ObjTypeModel } from "@app/shared/models/layerlist.model";


export class ExImServiceModel {
    id: string;
    code: string
    name: string
    type: ObjTypeModel
    level: number
    lgspId: string
    syncStatus: string
    syncDate: string
    parent: ExImServiceModel
}