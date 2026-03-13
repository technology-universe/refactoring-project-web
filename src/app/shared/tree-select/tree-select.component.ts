import { Component, Input, forwardRef, OnChanges, SimpleChanges } from '@angular/core';

import { TreeNode } from 'primeng/api';

import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-tree-select',
  templateUrl: './tree-select.component.html',
  styleUrls: ['./tree-select.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TreeSelectComponent),
      multi: true
    }
  ]
})

export class TreeSelectComponent implements ControlValueAccessor, OnChanges {

  @Input() nodes: TreeNode[] = [];
  @Input() placeholder: string = 'Select';
  @Input() multiple: boolean = false;

  filterText: string = '';
  value: any;
  selectedNodes: any;  
  selectedLabel: string = '';
  filteredNodes: TreeNode[] = [];
  onChange: any = () => {};
  onTouched: any = () => {};

  ngOnChanges(changes: SimpleChanges): void {

    if (changes['nodes']) {
      this.filteredNodes = this.nodes || [];
      this.updateLabel();
    }

  }

  writeValue(value: any): void {

    this.value = value;

    this.updateLabel();

  }

  registerOnChange(fn: any): void {

    this.onChange = fn;

  }

  registerOnTouched(fn: any): void {

    this.onTouched = fn;

  }

  selectNode(event: any): void {

    const node = event.node;

    if (this.multiple) {

      if (!this.value) {
        this.value = [];
      }

      const index = this.value.indexOf(node.key);

      if (index === -1) {

        this.value.push(node.key);

      } else {

        this.value.splice(index, 1);

      }

    } else {

      this.value = node.key;

    }

    this.updateLabel();

    this.onChange(this.value);

  }

  onSelectionChange(selection: any) {

    this.selectedNodes = selection;

    if (this.multiple) {

      this.value = Object.keys(selection || {});

    } else {

      this.value = selection?.key;

    }

    this.updateLabel();

    this.onChange(this.value);

  }

  // onNodeSelect(event: any) {

  //   if (this.multiple) {

  //     if (!this.value) {
  //       this.value = [];
  //     }

  //     const key = event.node.key;

  //     if (!this.value.includes(key)) {
  //       this.value.push(key);
  //     }

  //   } else {

  //     this.value = event.node.key;

  //   }

  //   this.updateLabel();

  //   this.onChange(this.value);

  // }  

onNodeSelect(event: any, op: any) {

  const node = event.node;

  if (this.multiple) {

    if (!this.value) {
      this.value = [];
    }

    if (!this.value.includes(node.key)) {
      this.value.push(node.key);
    }

  } else {

    this.value = node.key;

    /* single mode -> đóng panel */

    op.hide();

  }

  this.updateLabel();

  this.onChange(this.value);

}
  
  onNodeUnselect(event: any) {

    if (!this.multiple) return;

    const key = event.node.key;

    const index = this.value.indexOf(key);

    if (index > -1) {
      this.value.splice(index, 1);
    }

    this.updateLabel();

    this.onChange(this.value);

  } 
  
  clear(event: Event) {

    event.stopPropagation();

    this.value = this.multiple ? [] : null;

    this.selectedLabel = '';

    this.selectedNodes = null;

    this.onChange(this.value);

  }  

  updateLabel(): void {

    if (!this.value) {

      this.selectedLabel = '';

      return;

    }

    if (this.multiple && Array.isArray(this.value)) {

      const labels: string[] = [];

      this.findLabels(this.nodes, this.value, labels);

      this.selectedLabel = labels.join(', ');

    } else {

      const label = this.findLabel(this.nodes, this.value);

      this.selectedLabel = label || '';

    }

  }

  findLabel(nodes: TreeNode[], key: any): string | null {

    for (const node of nodes) {

      if (node.key === key) {
        return node.label || '';
      }

      if (node.children) {

        const found = this.findLabel(node.children, key);

        if (found) return found;

      }

    }

    return null;

  }

  findLabels(
    nodes: TreeNode[],
    keys: any[],
    labels: string[]
  ): void {

    for (const node of nodes) {

      if (keys.includes(node.key)) {

        labels.push(node.label || '');

      }

      if (node.children) {

        this.findLabels(node.children, keys, labels);

      }

    }

  }

  filterTree(): void {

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

        const matched = node.label
          ?.toLowerCase()
          .includes(keyword);

        if (node.children) {

          const children = this.filterNodes(
            node.children,
            keyword
          );

          if (children.length || matched) {

            return {
              ...node,
              children
            };

          }

        }

        if (matched) {

          return { ...node };

        }

        return null;

      })
      .filter(Boolean) as TreeNode[];

  }

}