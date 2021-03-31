export class CategoryMenuModel {
    id: number;
    name: string;
    url: string;
    category: string;
}

export class MenuModel {
    id: string;
    data: CategoryMenuModel[];
}