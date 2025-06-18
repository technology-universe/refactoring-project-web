import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  HostListener,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core';

@Component({
  selector: 'selectbox-menu-objclass',
  templateUrl: './selectbox.component.html',
  styleUrls: ['./selectbox.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectboxMenuObjclassComponent implements OnInit, OnChanges {
  @ViewChild('dropdownMenu', { static: false }) dropdownMenu!: ElementRef;
  @ViewChild('dropdownMenuButton', { static: false })
  dropdownMenuButton!: ElementRef;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const dropdownToggle =
      this.dropdownMenuButton?.nativeElement.contains(target);
    const dropdownMenu = this.dropdownMenu?.nativeElement.contains(target);

    // Nếu nhấp ngoài dropdown và modal, đóng dropdown
    if (!dropdownToggle && !dropdownMenu) {
      this.isOpen = false;
    }
  }

  @Input() data: any;
  @Input() validData: any[];
  @Input() title: string = 'Chọn Menu';
  @Input() selectedId: string = '';
  @Output() onSelect = new EventEmitter<any>();

  flattenedData: any[] = [];
  selectedItem: any = null;
  isOpen: boolean = false;
  searchTerm: string = '';
  filteredData: any[] = [];

  ngOnInit(): void {
    this.selectedId = this.selectedId || '';
    this.filteredData = this.data ? [...this.data] : [];
    this.flattenedData = this.data ? this.flattenTree(this.data) : [];
    this.selectDefault();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && changes['data'].currentValue) {
      this.data = this.prepareTreeData(changes['data'].currentValue);
      this.flattenedData = this.flattenTree(this.data);
      this.filteredData = [...this.data]; // Use hierarchical data for rendering
      this.selectDefault();
    }
    if (changes['selectedId'] && changes['selectedId'].currentValue) {
      this.selectedId = changes['selectedId'].currentValue;
      this.selectDefault();
    }
  }

  private prepareTreeData(nodes: any[], level: number = 0): any[] {
    return nodes.map((node) => ({
      ...node,
      expanded: false,
      displayName: `${' '.repeat(level * 2)}${node.name}`,
      children: node.children
        ? this.prepareTreeData(node.children, level + 1)
        : [],
    }));
  }

  onSearchChange(): void {
    const keyword = this.searchTerm.toLowerCase().trim();
    if (!keyword) {
      this.filteredData = this.data ? [...this.data] : []; // Reset to hierarchical data
      return;
    }
    this.filteredData = this.filterTree(this.data, keyword);
  }

  private flattenTree(nodes: any[], level: number = 0): any[] {
    let result: any[] = [];
    for (const node of nodes) {
      const flatNode = {
        ...node,
        level,
        displayName: `${' '.repeat(level * 2)}${node.name}`,
      };
      result.push(flatNode);
      if (node.children && node.children.length > 0) {
        result = result.concat(this.flattenTree(node.children, level + 1));
      }
    }
    return result;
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
          displayName: `${' '.repeat(level * 2)}${node.name}`,
          expanded: node.expanded || matched || filteredChildren.length > 0, // Preserve manual toggle state
          children: filteredChildren,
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
    // Force UI update by reassigning filteredData
    this.filteredData = [...this.filteredData];
  }

  selectItem(item: any): void {
    this.selectedItem = item;
    this.selectedId = item.id;
    this.onSelect.emit({ id: item.id, data: item });
    this.isOpen = false;
  }

  selectDefault(): void {
    if (this.selectedId && this.flattenedData.length > 0) {
      this.selectedItem =
        this.flattenedData.find((item) => item.id === this.selectedId) || null;
    }
  }

  isHide(menu) {
    const isHide = !this.validData?.some((item) => menu.id === item.id);
    return isHide;
  }
}
