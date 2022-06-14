import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';

export interface ItemSelectboxModel {
  id: string
  code: string
  name: string
  businessCode: string
  objClass: ObjClassModel
}

export interface ObjClassModel {
  code: string
}

@Component({
  selector: 'selectbox-multi-choice-table',
  templateUrl: './selectbox-multi-choice-table.component.html',
  styleUrls: ['./selectbox-multi-choice-table.component.scss']
})
export class SelectboxMultiChoiceTableComponent implements OnInit {
  @Input() searchId: string;
  @Input() currentValue: Array<ItemSelectboxModel>;
  @Input() title: string;
  @Input() dropdownData: Array<ItemSelectboxModel>;
  @Input() disabled: boolean = false;
  @Output() onSelect = new EventEmitter<Array<ItemSelectboxModel>>();

  scrollbarConfig: PerfectScrollbarConfigInterface =  {};
  
  searchKey: string;
  showingData: Array<ItemSelectboxModel> = [];
  returnData: Array<ItemSelectboxModel> = [];

  constructor() {
  }

  ngOnInit(): void {
    if (!this.title) this.title = "global_selectbox-multichoice-title";
    if (!this.searchId) this.searchId = Basic.uuidGenerator();
    else this.searchId = this.searchId + Basic.uuidGenerator();
  }

  checkCheckbox(id: string){
    this.returnData = this.currentValue ? this.currentValue : [];
    for (let item of this.returnData) {
      if (item.id === id) return true;
    }
    return false;
  }

  onCheck(itemData, isCheck: boolean){  
    if (isCheck) {
      this.returnData.push(itemData);
    } else {
      this.returnData = this.returnData.filter(item => item.id != itemData.id);
    }
    this.currentValue = this.returnData;
    this.onSelect.emit(this.returnData);
  }

  selectedMulti(dataList) {
    this.currentValue = dataList;
    this.onSelect.emit(dataList);
  }

  onClickDropdown(){
    this.showingData = this.dropdownData;
  }

  refresh() {
    this.currentValue = [];
  }

  onKeyUpSearch($event){
    this.searchKey = decodeURIComponent($event.search_string);
    if (this.searchKey !== "") this.searchData(this.searchKey);
    else this.showingData = this.dropdownData;
  }

  getBusinessCode(item) {
    return (item.businessCode) ? item.businessCode : item.code;
  }

  searchData(key: string){
    this.showingData = [];
    for (let item of this.dropdownData){
      let name = item.name as string;
      if (name.toLowerCase().includes(key.toLowerCase())) this.showingData.push(item);
    }
  }
}
