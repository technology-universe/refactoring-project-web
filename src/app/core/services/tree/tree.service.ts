import { Injectable, Input } from '@angular/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from './tree-node-item';

@Injectable({
  providedIn: 'root'
})
export class TreeService {

  nodeArray: TreeNodeItem[];
  treeNodes: TreeNode[];
  selectedNode: TreeNode[];

  expandAll: boolean = false;

  public showOrphan: boolean = true;

  constructor() {
    this.treeNodes = [];
    this.nodeArray = [];
    this.selectedNode = [];
  }

  buildTree() {
    let map: string[] = [];

    // Tạo map
    for (var i = 0; i < this.nodeArray.length; ++i) {
      map[this.nodeArray[i].id] = i;
    }

    // Map child node
    this.nodeArray.forEach(nodeItem => {
      if (nodeItem.parentId && (map[nodeItem.parentId] != undefined)) {
        let parent = this.nodeArray[map[nodeItem.parentId]];
        if (!parent.treeNode.children) {
          parent.treeNode.children = [];
        }
        parent.treeNode.children.push(nodeItem.treeNode);
      } else {
        if(this.showOrphan || (!this.showOrphan && !nodeItem.parentId)) {
          this.treeNodes.push(nodeItem.treeNode);
        }
      }
    })

    // Expand
    this.nodeArray.forEach(nodeItem => {
      if (nodeItem.treeNode.children && nodeItem.treeNode.children.length > 0) {
        nodeItem.treeNode.expanded = this.expandAll;
      } else {
        nodeItem.treeNode.leaf = true;
      }
    })
  }

  buildSelectedNode(keysToBeSelected: string[]) {
    this.selectedNode = [];

    keysToBeSelected.forEach(key => {
      this.nodeArray.filter(x => x.id == key).forEach(nodeItem => {
        this.selectedNode.push(nodeItem.treeNode);
      })
    })

    this.checkPartial();
  }

  checkPartial() {
    this.selectedNode.forEach(node => {
      if (node.children) {
        let count = this.selectedNode.filter(x => x.data.parentId == node.data.id).length;
        if (count < node.children.length) { node.partialSelected = true; } else { node.partialSelected = false; }
      }
    })
  }

  changePartial(id: string) {
    // PrimeNG 11 & Angular 11
    let item = this.nodeArray.find(x => x.id == id);
    if (item) this.changePartial_recursive(item);
  }

  private changePartial_recursive(item: TreeNodeItem) {
    let parent = this.nodeArray.find(x => x.id == item.parentId);
    if (parent) {
      let count = this.selectedNode.filter(x => x.data.parentId == parent.id).length;
      //if(count == 0){
      //  parent.treeNode.partialSelected = false;
      //} else
      if (count < parent.treeNode.children.length) {
        if (!this.selectedNode.find(x => x.data.id == parent.id)) {
          this.selectedNode.push(parent.treeNode);
        }
        parent.treeNode.partialSelected = true;
      }
      this.changePartial_recursive(parent);
    }
  }

  sortTree() {

  }

  onNodeSelect(id: string) {

  }

  onNodeUnselect(id: string) {

  }

  findChildrenNode(topNode: TreeNode, selectedNode: TreeNode, list: any) {
    if (topNode.children != null) {
      for (let i = 0; i < topNode.children.length; i++) {
        if (topNode.children[i].data.id == selectedNode.data.id) {
          return;
        }
        else {
          this.findChildrenNode(topNode.children[i], selectedNode, list);
          list.push(topNode.children[i])
        }
      }
    }
    else return;
  }
}