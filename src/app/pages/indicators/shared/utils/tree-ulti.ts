import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

export abstract class TreeUlti {

    private static nodes: TreeNode[] = [];
    private static selectedNode: TreeNode[] = [];

    constructor() { }

    public addAllMapWidgets() {

    }

    public static checkNode2(nodes: TreeNode[], selectKeys: string[]){
        //this.nodes = [];
        this.selectedNode = [];
        this.checkNode2_recursive(nodes, selectKeys);
        this.checkNode3_recursive(nodes);
        //this.nodes = nodes;
        //this.checkNode4_recursive(this.nodes);
        return this.selectedNode;
    }
    public static checkNode2_recursive(nodes: TreeNode[], selectKeys: string[]){
        nodes.forEach(node =>{
            if(selectKeys.find(x => x == node.key)){
                this.selectedNode.push(node);
            }

            if(node.children){
                this.checkNode2_recursive(node.children, selectKeys);
            }
        })
    }
    public static checkNode3_recursive(nodes: TreeNode[]){
        this.selectedNode.forEach(node => {
            if(node.children && node.children.length > 0){
                let count = 0;
                node.children.forEach(children => {
                    if(this.selectedNode.find(x => x.key == children.key)){
                        ++count;
                    }
                })

                if(count == node.children.length)
                    node.partialSelected = false;
                else
                    node.partialSelected = true;
            }
        })
    }
    public static checkNode4(nodes: TreeNode[]){
        this.nodes = nodes;
        this.checkNode4_recursive(this.nodes);
        return this.nodes;
    }
    public static checkNode4_recursive(nodes: TreeNode[]){
        nodes.forEach(node =>{
            this.selectedNode.forEach(x =>{
                if(x.key == node.key)
                    node.partialSelected = x.partialSelected
            });

            if(node.children){
                this.checkNode4_recursive(node.children);
            }
        })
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
            this.checkNode_recursive(nodes[i].children, str);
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
