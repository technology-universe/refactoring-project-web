import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'selectbox-menu-objclass',
  templateUrl: './selectbox.component.html',
  styleUrls: ['./selectbox.component.scss']
})
export class SelectboxMenuObjclassComponent implements OnInit, OnChanges {
  @Input() data: any;
  @Input() title: string = 'Chọn chức năng';
  @Input() selectedId: string = '';
  @Output() onSelect = new EventEmitter<any>();

  flattenedData: any[] = [];
  selectedItem: any = null;
  isOpen: boolean = false;

  searchTerm: string = '';
  filteredData: any[] = [];

  ngOnInit(): void {
    this.selectedId = this.selectedId || '';
    this.selectDefault();
    this.filteredData = [...this.flattenedData];
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && changes['data'].currentValue) {
      this.selectDefault();
      this.onSearchChange();
    }
    if (changes['selectedId'] && changes['selectedId'].currentValue) {
      this.selectedId = changes['selectedId'].currentValue;
      this.selectDefault();
    }
  }

  onSearchChange(): void {
    const keyword = this.searchTerm.toLowerCase().trim();
    if (!keyword) {
      this.filteredData = [...this.data]; 
      return;
    }
  
    this.filteredData = this.filterTree(this.data, keyword);
  }
  
  private filterTree(nodes: any[], keyword: string, level: number = 0): any[] {
    const filtered: any[] = [];
  
    for (const node of nodes) {
      const nodeName = node.name.toLowerCase();
      const matched = nodeName.includes(keyword);
  
      let filteredChildren = [];
      if (node.children && node.children.length > 0) {
        filteredChildren = this.filterTree(node.children, keyword, level + 1);
      }
  
      if (matched || filteredChildren.length > 0) {
        filtered.push({
          ...node,
          displayName: `${''.repeat(level)} ${node.name}`,
          expanded: matched || filteredChildren.length > 0,
          children: filteredChildren
        });
      }
    }
  
    return filtered;
  }
  
  

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }
  toggleNode(item: any): void {
    item.expanded = !item.expanded;
  }
  

  selectItem(item: any): void {
    this.selectedItem = item;
    this.selectedId = item.id;
    this.onSelect.emit({ id: item.id, data: item });
    this.isOpen = false;
  }
  
  

  selectDefault(): void {
    if (this.selectedId && this.flattenedData.length > 0) {
      this.selectedItem = this.flattenedData.find(item => item.id === this.selectedId) || null;
    }
  }
}
