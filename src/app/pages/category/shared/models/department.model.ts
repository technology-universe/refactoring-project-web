export class DepartmentModel {
    id: string;
    code: string
    name: string
    show: number
    parentId: string
    parent: DepartmentModel
    childCount: number
}