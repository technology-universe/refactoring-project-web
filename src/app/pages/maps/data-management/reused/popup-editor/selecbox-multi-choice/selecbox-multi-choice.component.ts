import { Component, OnInit, Input, Output, EventEmitter, ViewChild, SimpleChange } from '@angular/core';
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
  mainApiUrl: string = ""

  constructor(private fieldsService: FieldsService) {
  }

  ngOnInit(): void {
    if (!this.title) this.title = "global_selectbox-multichoice-title";
    this.returnData = this.currentValue ? this.currentValue : [];
  }

  ngOnChanges(changes: SimpleChange) {
    // if (changes.currentValue && changes.currentValue.currentValue) {
    //   this.returnData = [];
    //   for (let item of changes.currentValue.currentValue) {
    //     console.log(item)
    //     this.returnData.push(item.code);
    //   } 
    // }
  }

  ngAfterViewInit(){
    this.mainApiUrl = this.apiUrl;
    this.loadData(this.searchKey);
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

  loadData(searchKey: string){
    if (this.mainApiUrl.includes("?")) this.apiUrl = this.mainApiUrl + "&searchKey=" + searchKey;
    else this.apiUrl = this.mainApiUrl + "?searchKey=" + searchKey;
    
    try {
      this.fieldsService.getSelectboxForPopupEditor(this.apiUrl).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dropdownData = result.data;
          this.showingData = result.data;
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
    this.showingData = this.dropdownData;
  }

  onKeyUpSearch($event){
    this.searchKey = $event.search_string;
    this.loadData(this.searchKey);
    // if (this.searchKey !== "") this.searchData(this.searchKey);
    // else this.showingData = this.dropdownData;
  }
}
