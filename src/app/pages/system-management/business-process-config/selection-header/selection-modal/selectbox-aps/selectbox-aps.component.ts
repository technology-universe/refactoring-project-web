import { Component, OnInit, Input, Output, EventEmitter, SimpleChange } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'selectbox-aps',
  templateUrl: './selectbox-aps.component.html',
  styleUrls: ['./selectbox-aps.component.scss']
})
export class SelectboxApsComponent implements OnInit {

  @Input() data: any;
  @Input() searchId: any;
  @Input() selectedData: any;
  @Input() title: string;
  @Input() disabled: boolean;
  @Output() onSelect = new EventEmitter<any>();

  searchKey: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface =  {};
  showingData: any = [];
  firstTitle: string = "busi-proc-config-selection_admstr_proced-placeholder";

  constructor() {
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChange) {
    if (this.selectedData?.name) this.title = this.selectedData.name;
    else this.refresh();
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
    this.title = data.name;
    this.onSelect.emit({
      id: data.id,
      data: data
    })
  }

  onKeyUpSearch($event){
    this.searchKey = $event.search_string;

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
    this.title = this.firstTitle;
  }

}
