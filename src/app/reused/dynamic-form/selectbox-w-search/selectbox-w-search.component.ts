import { Component, OnInit, Input, Output, EventEmitter, ViewChild, SimpleChanges } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'dynamic-selectbox-w-search',
  templateUrl: './selectbox-w-search.component.html',
  styleUrls: ['./selectbox-w-search.component.scss']
})
export class DynamicSelectboxWSearchComponent implements OnInit {

  @Input() data: any;
  @Input() searchId: any;
  @Input() selectedData: any;
  @Input() title: string;
  @Input() disabled: boolean;
  @Output() onSelect = new EventEmitter<any>();
  @Output() onReload = new EventEmitter<any>();

  searchKey: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface =  {};
  showingData: any = [];
  showingTitle: string = "";
  firstTitle: string = "";

  constructor() {
  }

  ngOnInit(): void {
    if (typeof this.disabled != "boolean") this.disabled = false;
    this.showingTitle = this.firstTitle = this.title;
    if (!this.searchId) this.searchId = Basic.uuidGenerator();
    else this.searchId = this.searchId + Basic.uuidGenerator();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // if (changes.selectedData && changes.selectedData.currentValue?.code === changes.selectedData?.previousValue?.code) {
    //   this.title = this.firstTitle;
    // }

    if (this.selectedData) {
      const selectedItem = this.data?.find(element => element.code === this.selectedData || element.code === this.selectedData?.code);
      this.showingTitle = selectedItem?.name || this.firstTitle;
    } else {
      this.showingTitle = this.firstTitle;
    }
  }

  onClickDropdown(){
    this.searchKey = "";
    let inputElm = document.getElementById(this.searchId) as HTMLInputElement;
    inputElm.value = this.searchKey;
    this.showingData = this.data;
  }

  onChange($event){
    let id = $event.target.value;
    let data;
    for (let item of this.data){
      if (item.id === id) data = item;
    }
    this.onSelect.emit({
      id: id,
      data: data
    })
  }

  selectedRow(data){
    this.showingTitle = data.name;
    this.onSelect.emit({
      id: data.id,
      data: data
    })
  }

  onKeyUpSearch($event){
    this.searchKey = decodeURIComponent($event.search_string);
    if (this.searchKey !== "") this.searchData(this.searchKey);
    else this.showingData = this.data;
  }

  searchData(key: string){
    this.showingData = [];
    for (let item of this.data){
      let name = item.name as string;
      if (name.toLowerCase().includes(key.toLowerCase())) this.showingData.push(item);
    }
  }

  refresh(){
    this.showingTitle = this.firstTitle;
  }
}
