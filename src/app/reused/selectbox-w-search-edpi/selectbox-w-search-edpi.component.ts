import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'selectbox-w-search-edpi',
  templateUrl: './selectbox-w-search-edpi.component.html',
  styleUrls: ['./selectbox-w-search-edpi.component.scss'],
})
export class SelectboxWSearchEdpiComponent implements OnInit {
  @Input() data: any;
  @Input() searchId: any;
  @Input() title: string;
  @Input() disabled: boolean;
  @Input() valueAll: boolean = false;
  @Input() set inputAllValue(value: any) {
    if (value) {
      this.itemAllValue = value;
    }
  }
  @Output() onSelect = new EventEmitter<any>();

  searchKey: string = '';
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  showingData: any = [];
  firstTitle: string = '';
  isNoData: boolean = false;

  itemAllValue = {
    code: null,
    value: null,
    name: 'Tất cả',
  };

  constructor() {}

  ngOnInit(): void {
    if (typeof this.disabled != 'boolean') this.disabled = false;
    this.firstTitle = this.title;
    if (!this.searchId) this.searchId = Basic.uuidGenerator();
    else this.searchId = this.searchId + Basic.uuidGenerator();
  }

  onClickDropdown() {
    this.searchKey = '';
    let inputElm = document.getElementById(this.searchId) as HTMLInputElement;
    inputElm.value = this.searchKey;
    this.showingData = this.valueAll
      ? [this.itemAllValue, ...this.data]
      : this.data;
  }

  onChange($event) {
    let id = $event.target.value;
    let data;
    for (let item of this.data) {
      if (item.id === id) data = item;
    }
    this.onSelect.emit({
      id: id,
      data: data,
    });
  }

  selectedRow(data) {
    this.title = data.name;
    this.onSelect.emit({
      id: data.id,
      data: data,
    });
  }

  onKeyUpSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    if (this.searchKey !== '') this.searchData(this.searchKey);
    else this.showingData = this.data;
  }

  searchData(key: string) {
    this.showingData = [];
    for (let item of this.data) {
      let name = item.name as string;
      if (name.toLowerCase().includes(key.toLowerCase()))
        this.showingData.push(item);
    }
    this.isNoData = this.showingData.length === 0;
  }

  refresh() {
    this.title = this.firstTitle;
  }
}
