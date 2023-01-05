import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-selectbox-w-search',
  templateUrl: './selectbox-w-search.component.html',
  styleUrls: ['./selectbox-w-search.component.scss']
})
export class SelectboxWSearchComponent implements OnInit {

  @Input() data: any;
  @Input() searchId: any;
  @Input() title: string;
  @Output() onSelect = new EventEmitter<any>();

  searchKey: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  showingData: any = [];
  firstTitle: string = "";
  isShowSearchBox: boolean = false;
  isShowCode: boolean = false;

  constructor() {
  }

  ngOnInit(): void {
    this.firstTitle = this.title;
    if (this.title === "zoning-management-code") this.isShowCode = true;
  }

  onClickDropdown() {
    this.searchKey = "";
    let inputElm = document.getElementById(this.searchId) as HTMLInputElement;
    if (inputElm != null)
      inputElm.value = this.searchKey;
    this.showingData = this.data;
  }

  onChange($event) {
    let id = $event.target.value;
    let data;
    for (let item of this.data) {
      if (item.id === id) data = item;
    }
    this.onSelect.emit({
      id: id,
      data: data
    })
  }

  selectedRow(data) {
    if (this.isShowCode) {
      this.title = data.code;
    } else {
      this.title = data.name;
    }
    
    this.onSelect.emit({
      id: data.id,
      data: data
    })
  }

  onKeyUpSearch($event) {
    this.searchKey = $event.search_string;

    if (this.searchKey !== "") this.searchData(this.searchKey);
    else this.showingData = this.data;
  }

  searchData(key: string) {
    this.showingData = [];
    for (let item of this.data) {
      let name = item.name as string;
      if (name.toLowerCase().includes(key.toLowerCase())) this.showingData.push(item);
    }
  }

  refresh() {
    this.title = this.firstTitle;
  }
}
