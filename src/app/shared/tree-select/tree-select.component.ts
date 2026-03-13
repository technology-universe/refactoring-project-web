import { Component, Input, OnInit } from '@angular/core';
import { TreeNode } from 'primeng/api';

@Component({
  selector: 'app-tree-select',
  templateUrl: './tree-select.component.html',
  styleUrls: ['./tree-select.component.scss']
})
export class TreeSelectComponent implements OnInit {

  @Input() nodes: TreeNode[] = [];
  @Input() multiple = false;

  filterText: string = '';

  filteredNodes: TreeNode[] = [];

  ngOnInit() {
    this.filteredNodes = this.nodes;
  }

  filterTree() {

    if (!this.filterText) {
      this.filteredNodes = this.nodes;
      return;
    }

    const keyword = this.filterText.toLowerCase();

    this.filteredNodes = this.filterNodes(this.nodes, keyword);

  }

  filterNodes(nodes: TreeNode[], keyword: string): TreeNode[] {

    return nodes
      .map(node => {

        const matched = node.label?.toLowerCase().includes(keyword);

        if (node.children) {

          const children = this.filterNodes(node.children, keyword);

          if (children.length || matched) {
            return { ...node, children };
          }

        }

        if (matched) {
          return { ...node };
        }

        return null;

      })
      .filter(Boolean) as TreeNode[];

  }

  selectNode(event: any) {
    console.log(event.node);
  }

}