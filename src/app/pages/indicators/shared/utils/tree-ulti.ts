import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

export abstract class TreeUlti {

    private static selectedNode: TreeNode[] = [];

    constructor() { }

    public addAllMapWidgets() {

    }
    
    public static checkNode(nodes: TreeNode[], str: string[]) {
        this.checkNode_recursive(nodes, str);
        return this.selectedNode;
    }

    public static checkNode_recursive(nodes: TreeNode[], str: string[]) {
        for (let i = 0; i < nodes.length; i++) {
            if (!nodes[i].leaf && nodes[i].children[0].leaf) {
                for (let j = 0; j < nodes[i].children.length; j++) {
                    if (str.includes(nodes[i].children[j].key)) {
                        if (!this.selectedNode.includes(nodes[i].children[j])) {
                            this.selectedNode.push(nodes[i].children[j]);
                        }
                    }
                }
            }
            if (nodes[i].leaf) {
                return;
            }
            this.checkNode(nodes[i].children, str);
            let count = nodes[i].children.length;
            let c = 0;
            for (let j = 0; j < nodes[i].children.length; j++) {
                if (this.selectedNode.includes(nodes[i].children[j])) {
                    c++;
                }
                if (nodes[i].children[j].partialSelected) nodes[i].partialSelected = true;
            }
            if (c == 0) { }
            else if (c == count) {
                nodes[i].partialSelected = false;
                if (!this.selectedNode.includes(nodes[i])) {
                    this.selectedNode.push(nodes[i]);
                }
            }
            else {
                nodes[i].partialSelected = true;
            }
        }
    }

    public static checkChildrens(nodes: TreeNode[]){
        nodes.forEach(node =>{
            this.checkChildren(node);
        })
    }

    public static checkChildren(node: TreeNode){
        if(node.children == undefined || node.children.length == 0){
            node.leaf = true;
            node.expanded = false;
        } else{
            node.leaf = false;
            node.expanded = true;
            node.children.forEach(chilNode => {
                this.checkChildren(chilNode);
            })
        }
    }


}
