import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Basic } from '@app/core/lib/basic';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-selectbox-multi-choice',
  templateUrl: './selectbox-multi-choice.component.html',
  styleUrls: ['./selectbox-multi-choice.component.scss']
})
export class SelectboxMultiChoiceComponent implements OnInit {
  @Input() data: any;
  @Input() currentValue: any;
  @Input() title: string;
  @Input() showingColumn: string // code or name
  @Input() searchId: any;
  @Input() dropdownData;
  @Output() onSelect = new EventEmitter<any>();

  scrollbarConfig: PerfectScrollbarConfigInterface =  {};
  
  showingData: any = [];
  returnData: any = [];
  searchKey: string = ""
  constructor() {
  }

  ngOnInit(): void {
    if (!this.title) this.title = "global_selectbox-multichoice-title";
    if (!this.showingColumn) this.showingColumn = 'name'
    if (!this.searchId) this.searchId = Basic.uuidGenerator();
    else this.searchId = this.searchId + Basic.uuidGenerator();
  }

  checkCheckbox(code: string){
    let data;
    this.returnData = this.currentValue ? this.currentValue : [];
    for (let i of this.returnData) {
      if (code === i.code) data = code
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
    this.currentValue = this.returnData
    this.onSelect.emit(this.returnData);
  }

  onClickDropdown(){
    this.showingData = this.dropdownData;
  }

  onKeyUpSearch($event){
    this.searchKey = decodeURIComponent($event.search_string);
    if (this.searchKey !== "") this.searchData(this.searchKey);
    else this.showingData = this.data;
  }

  searchData(key: string){
    this.showingData = [];
    for (let item of this.data){
      if (this.showingColumn == 'name') {
        let name = item.name as string;
        if (name.toLowerCase().includes(key.toLowerCase())) this.showingData.push(item);  
      }
      
      else if (this.showingColumn == 'code') {
        let code = item.code as string;
        if (code.toLowerCase().includes(key.toLowerCase())) this.showingData.push(item);  
      }
    }
  }
}
