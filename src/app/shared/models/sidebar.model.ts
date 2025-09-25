import { ObjClassModel } from "./main.model";
export class SidebarParent {
    constructor() {
    }
    name: string;
    routerLink: string;
    icon: string;
    isExpand: boolean;
    isAdmin: boolean;
    isDefault?: boolean;
    child: SidebarChild[];
}

export class SidebarChild {
    constructor() {
    }
    name: string;
    routerLink: string;
    isDefault?: boolean;
    isCheckPerm?: {
        objClass: ObjClassModel
    }
}
