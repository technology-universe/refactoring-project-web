import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';

export interface ItemSelectboxModel {
  code: string
  name: string
  businessCode: string
  objClass: ObjClassModel
}

export interface ObjClassModel {
  code: string
}

@Component({
  selector: 'selectbox-multi-choice-v1',
  templateUrl: './selectbox-multi-choice-v1.component.html',
  styleUrls: ['./selectbox-multi-choice-v1.component.scss']
})
export class SelectboxMultiChoiceV1Component implements OnInit {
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
  
  private itemAllValue: ItemSelectboxModel = {
    code: "ALL",
    name: "Tất cả",
    businessCode: "ALL",
    objClass: {
      code: "CLASS_ALL"
    }
  };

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
      let codeExtend = this.getBusinessCode(i) + i.objClass.code;
      if (code === codeExtend) data = code
    }
    if (data) return true;
    else return false;
  }

  onCheck(data, isCheck: boolean){    
    if (data.code === this.itemAllValue.code) {
      this.returnData = (isCheck) ? this.showingData.filter(i => i.businessCode != data.businessCode) : [];
    } else {
      if (isCheck) {
        this.returnData.push(data);
      } else {
        this.returnData = this.returnData.filter(i => i.businessCode != data.businessCode);
      }
    }
    this.currentValue = this.returnData;
    this.onSelect.emit(this.returnData);
  }

  selectedMulti(dataList) {
    this.currentValue = dataList;
    this.onSelect.emit(dataList);
  }

  onClickDropdown(){
    this.showingData = [this.itemAllValue, ...this.dropdownData];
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
      let businessCode = item.businessCode as string;
      if (name?.toLowerCase()?.includes(key?.toLowerCase()) || businessCode?.toLowerCase()?.includes(key?.toLowerCase())) this.showingData.push(item);
    }
  }
}
