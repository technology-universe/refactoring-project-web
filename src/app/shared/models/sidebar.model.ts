export class SidebarParent {
    constructor() {
    }
    name: string;
    routerLink: string;
    icon: string;
    isExpand: boolean;
    child: SidebarChild[];
}

export class SidebarChild {
    constructor() {
    }
    name: string;
    routerLink: string;
}
