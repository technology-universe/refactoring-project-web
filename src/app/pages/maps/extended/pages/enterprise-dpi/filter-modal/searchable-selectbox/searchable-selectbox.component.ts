import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Basic } from '@app/core/lib/basic';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { KeyValueModel } from '@shared/models/global.model';

@Component({
  selector: 'searchable-selectbox',
  templateUrl: './searchable-selectbox.component.html',
  styleUrls: ['./searchable-selectbox.component.scss']
})
export class SearchableSelectboxComponent implements OnInit {
  @Input() data: any;
  @Input() selectedData: KeyValueModel;
  @Input() title: string;
  @Input() disabled: boolean;
  @Output() onSelect = new EventEmitter<any>();

  searchKey: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface =  {};
  showingData: any = [];
  searchId: string = "";

  showingTitle: string = "";
  currentSelected: any;

  constructor() {
    this.searchId = Basic.uuidGenerator();
  }

  ngOnChanges() {
    if (!this.selectedData.value) this.showingTitle = this.title;
    else {
      for (let item of this.data) {
        if (item[this.selectedData.key] === this.selectedData.value) {
          this.currentSelected = item;
          break;
        }
      }
      if (this.currentSelected && this.currentSelected.name) this.showingTitle = this.currentSelected.name;
    }
  }

  ngOnInit(): void {
    if (typeof this.disabled != "boolean") this.disabled = false;
    if (this.selectedData && this.selectedData.key && this.selectedData.value) {
      for (let item of this.data) {
        if (item[this.selectedData.key] === this.selectedData.value) {
          this.currentSelected = item;
          break;
        }
      }
      if (this.currentSelected && this.currentSelected.name) this.showingTitle = this.currentSelected.name;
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
    this.showingTitle = this.title;
  }
}
