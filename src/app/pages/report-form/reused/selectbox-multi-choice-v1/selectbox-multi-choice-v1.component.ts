import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'selectbox-multi-choice-v1',
  templateUrl: './selectbox-multi-choice-v1.component.html',
  styleUrls: ['./selectbox-multi-choice-v1.component.scss']
})
export class SelectboxMultiChoiceV1Component implements OnInit {
  @Input() searchId: any;
  @Input() currentValue: Array<any>;
  @Input() title: string;
  @Input() dropdownData;
  @Input() disabled: boolean = false;
  @Output() onSelect = new EventEmitter<any>();

  scrollbarConfig: PerfectScrollbarConfigInterface =  {};
  
  searchKey: string;
  showingData: Array<any> = [];
  returnData: Array<any> = [];

  constructor() {
  }

  ngOnInit(): void {
    if (!this.title) this.title = "global_selectbox-multichoice-title";
    if (!this.searchId) this.searchId = Basic.uuidGenerator();
    else this.searchId = this.searchId + Basic.uuidGenerator();
  }

  checkCheckbox(code: string){
    let data;
    this.returnData = this.currentValue ? this.currentValue : [];
    for (let i of this.returnData) {
      let codeExtend = i.code + i.objClass.code;
      if (code === codeExtend) data = code
    }
    if (data) return true;
    else return false;
  }

  onCheck(data, isCheck: boolean){    
    if (isCheck) {
      this.returnData.push(data)
    } else {
      this.returnData = this.returnData.filter(i => i.code != data.code);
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

  searchData(key: string){
    this.showingData = [];
    for (let item of this.dropdownData){
      let name = item.name as string;
      if (name.toLowerCase().includes(key.toLowerCase())) this.showingData.push(item);
    }
  }
}
