import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'selecbox-multi-choice',
  templateUrl: './selecbox-multi-choice.component.html',
  styleUrls: ['./selecbox-multi-choice.component.scss']
})
export class SelecboxMultiChoiceComponent implements OnInit {
  @Input() apiUrl: string;
  @Input() searchId: string;
  @Input() currentValue: any;
  @Input() title: string;
  @Output() onSelect = new EventEmitter<any>();

  scrollbarConfig: PerfectScrollbarConfigInterface =  {};
  dropdownData: any = [];
  showingData: any = [];
  searchKey: string = "";
  returnData: any = [];

  constructor(private fieldsService: FieldsService) {
  }

  ngOnInit(): void {
    if (!this.title) this.title = "global_selectbox-multichoice-title";
    this.loadData();
    this.returnData = this.currentValue ? this.currentValue : [];
  }

  checkCheckbox(code: string){
    let data;
    
    for (let i of this.returnData) {
      if (code === i) data = code
    }

    if (data) return true;
    else return false;
  }

  selectedRow(data){
    this.title = data.name;
    this.onSelect.emit({
      id: data.id,
      data: data
    })
  }

  onCheck(data, isCheck: boolean){
    if (isCheck) {
      this.returnData.push(data.code)
    } else {
      this.returnData = Basic.removeItem(this.returnData, data.code)
    }
    this.onSelect.emit(this.returnData);
  }

  loadData(){
    try {
      this.fieldsService.getSelectboxForPopupEditor(this.apiUrl).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dropdownData = result.data;
        } else {
          console.error(result.message);
        }
      }, error => {
        console.error(error.statusText);
      })
    } catch (error) {
      console.error(error.statusText);
    }
  }

  onClickDropdown(){
    this.searchKey = "";
    let inputElm = document.getElementById(this.searchId) as HTMLInputElement;
    inputElm.value = this.searchKey;
    this.showingData = this.dropdownData;
  }

  onKeyUpSearch($event){
    this.searchKey = $event.search_string;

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
