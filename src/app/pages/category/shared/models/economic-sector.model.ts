export class EconomicSectorModel {
    id: string;
    code: string
    name: string
    parentCode: string
    parentId: string
    lgspId: string
    syncStatus: string
    syncDate: string
    show: string
    parent: EconomicSectorModel
    childCount: number
}