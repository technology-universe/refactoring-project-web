import { TreeNode } from 'primeng/api';

export class TreeNodeItem{
    id: string;
    parentId: string;

    treeNode: TreeNode;

    constructor(id: string, parentId: string, treeNode: TreeNode){
        this.id = id;
        this.parentId = parentId;
        this.treeNode = treeNode;
    }
}