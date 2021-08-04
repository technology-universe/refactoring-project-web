export class ProductOfIndustryModel {
    id: string;
    code: string
    name: string
    parentCode: string
    parentId: string
    lgspId: string
    syncStatus: string
    syncDate: string
    show: number
    unit: string
    parent: ProductOfIndustryModel
    childCount: number
}