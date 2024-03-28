import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';

export interface ItemSelectboxModel {
  id: string
  code: string
  name: string
  nameEn: string
  subCode: string
}

export interface ObjClassModel {
  code: string
}

@Component({
  selector: 'app-selectbox-multi-choice-field',
  templateUrl: './selectbox-multi-choice-field.component.html',
  styleUrls: ['./selectbox-multi-choice-field.component.scss']
})
export class SelectboxMultiChoiceFieldComponent implements OnInit {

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

  checkCheckbox(code: string, subCode){
    this.returnData = this.currentValue ? this.currentValue : [];
    for (let item of this.returnData) {
      if (subCode) {
        if (item.code === code && item.subCode === subCode) return true;
      } else {
        if (item.code === code) return true;
      }
    }
    return false;
  }

  onCheck(itemData, isCheck: boolean){  
    if (isCheck) {
      this.returnData.push(itemData);
    } else {
      this.returnData = this.returnData.filter(item => !(item.subCode == itemData.subCode && item.code == itemData.code))
    }
    this.currentValue = this.returnData;
    console.log(this.returnData)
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

  searchData(key: string){
    this.showingData = [];
    for (let item of this.dropdownData){
      let name = item.name as string;
      let code = item.code as string;

      if (name.toLowerCase().includes(key.toLowerCase()) || 
          code.toLowerCase().includes(key.toLowerCase())) this.showingData.push(item);
    }
  }

}
