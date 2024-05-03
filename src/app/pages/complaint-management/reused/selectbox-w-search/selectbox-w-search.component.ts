import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Assignee } from '@app/pages/major-handling/shared/models/document.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-selectbox-w-search-doc',
  templateUrl: './selectbox-w-search.component.html',
  styleUrls: ['./selectbox-w-search.component.scss'],
})
export class ComplaintSelectboxWSearchForDocComponent implements OnInit {
  @Input()
  get data() {
    return this._data;
  }
  set data(data: Assignee[]) {
    if (data != null) {
      this.dataBox = data;
      for (let item of data) {
        if (item?.phone && item?.email)
          item.sub1 = item?.phone + ' - ' + item?.email;
        if (!item?.phone && item?.email) item.sub1 = item?.email;
        if (item?.phone && !item?.email) item.sub1 = item?.phone;
        if (item?.position && item?.department)
          item.sub2 = item?.position?.name + ' - ' + item?.department?.name;
        if (!item?.position && item?.department)
          item.sub2 = item?.department?.name;
        if (item?.position && !item?.department)
          item.sub2 = item?.position?.name;
      }
    }
  }
  private _data: Assignee[] = null;

  @Input() searchId: any;
  @Input() title: string;
  @Input() disabled: boolean;
  @Output() onSelect = new EventEmitter<any>();
  dataBox: Assignee[] = [];
  sub1: string;
  sub2: string;
  searchKey: string = '';
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  showingData: any = [];
  firstTitle: string = '';

  constructor() {}

  ngOnInit(): void {
    if (typeof this.disabled != 'boolean') this.disabled = false;
    this.firstTitle = this.title;
  }

  onClickDropdown() {
    this.searchKey = '';
    let inputElm = document.getElementById(this.searchId) as HTMLInputElement;
    inputElm.value = this.searchKey;
    this.showingData = this.dataBox;
  }

  onChange($event) {
    let id = $event.target.value;
    let data;
    for (let item of this.dataBox) {
      if (item?.id === id) data = item;
    }
    this.onSelect.emit({
      id: id,
      data: data,
    });
  }

  selectedRow(item) {
    this.title = item?.user?.lastName + ' ' + item?.user?.firstName;
    this.onSelect.emit({
      id: item?.user?.id,
      data: item,
    });
  }

  onKeyUpSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    if (this.searchKey !== '') this.searchData(this.searchKey);
    else this.showingData = this.dataBox;
  }

  searchData(key: string) {
    this.showingData = [];
    for (let item of this.dataBox) {
      let name = (item?.lastName + ' ' + item?.firstName) as string;
      if (name.toLowerCase().includes(key.toLowerCase()))
        this.showingData.push(item);
    }
  }

  refresh() {
    this.title = this.firstTitle;
  }
}
