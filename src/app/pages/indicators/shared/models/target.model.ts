export class TargetModel {
    id: string
    name: string
    description: string
    reportId: string
    parentId: string
    parent: TargetModel
    childCount: number
    show: string
}