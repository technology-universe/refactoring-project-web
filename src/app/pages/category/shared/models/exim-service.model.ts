export class ExImServiceModel {
    id: string;
    code: string
    name: string
    parentCode: string
    parentId: string
    type: number
    level: number
    show: string
    lgspId: string
    syncStatus: string
    syncDate: string
    parent: ExImServiceModel
    childCount: number
}