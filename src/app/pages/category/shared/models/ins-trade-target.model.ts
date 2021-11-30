export class InsTradeTargetModel {
    id: string;
    code: string
    name: string
    parentCode: string
    parentId: string
    isGroup: number
    lgspId: string
    syncStatus: string
    syncDate: string
    parent: InsTradeTargetModel
    childCount: number
}