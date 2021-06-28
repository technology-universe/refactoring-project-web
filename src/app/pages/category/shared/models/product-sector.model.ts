export class ProductSectorModel {
    id: string;
    code: string
    name: string
    parentCode: string
    parentId: string
    lgspId: string
    syncStatus: string
    syncDate: string
    show: number
    parent: ProductSectorModel
    childCount: number
}