export class TargetModel {
    id: string
    name: string
    description: string
    unitId: string
    parentId: string
    parent: TargetModel
    childCount: number
    show: string
}