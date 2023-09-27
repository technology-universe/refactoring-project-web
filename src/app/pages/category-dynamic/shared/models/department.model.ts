export class DepartmentModel {
    id: string;
    code: string
    name: string
    show: string
    parentId: string
    parent: DepartmentModel
    childCount: number
}