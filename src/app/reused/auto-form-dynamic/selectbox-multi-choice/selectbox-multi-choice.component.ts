import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { MultiChoiceListModalComponent } from '@app/reused/multi-choice-list-modal/multi-choice-list-modal.component';

@Component({
  selector: 'auto-form-multi-choice',
  templateUrl: './selectbox-multi-choice.component.html',
  styleUrls: ['./selectbox-multi-choice.component.scss']
})
export class SelectboxMultiChoiceComponent implements OnInit {

  @ViewChild(MultiChoiceListModalComponent) multiChoiceListModalComponent: MultiChoiceListModalComponent;
  
  @Input() apiUrl: string;
  @Input() disabled: boolean = false;
  @Input() searchId: string;
  @Input() currentValue: any;
  @Input() title: string;
  @Input() listField: any[] = [
    {code: 'code', name: 'Mã'},
    {code: 'name', name: 'Tên'},
  ];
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

  onCheck(data, isCheck: boolean){
    let code = data.code;
    if (isCheck) {
      this.returnData.push(code)
    } else {
      this.returnData = Basic.removeItem(this.returnData, code)
    }
    this.onSelect.emit(this.returnData);
  }

  loadData(searchKey: string){
    if (this.mainApiUrl.includes("?")) this.apiUrl = this.mainApiUrl + "&searchKey=" + searchKey;
    else this.apiUrl = this.mainApiUrl + "?searchKey=" + searchKey;
    
    this.fieldsService.getSelectboxForPopupEditor(this.apiUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.dropdownData = result.data;
        this.showingData = result.data;
      }
    })
  }

  onClickDropdown() {
    this.showingData = [...this.dropdownData]; 
    this.sortShowingData();
  }
  private sortShowingData() {
    this.showingData.sort((a, b) => {
      const isAChecked = this.returnData.includes(a.code);
      const isBChecked = this.returnData.includes(b.code);

      if (isAChecked && !isBChecked) return -1; 
      if (!isAChecked && isBChecked) return 1; 
      return 0; 
    });
  }
  onKeyUpSearch($event){
    this.searchKey = $event.search_string;
    this.loadData(this.searchKey);
  }

  showingCodeOrBusiCode(data){
    let code = "";
    code = data.businessCode ? data.businessCode : data.code;
    return code;
  }

  handleViewMultiChoiceList($event) {
    $event.stopPropagation();
    const selectedData = this.dropdownData.filter(item => this.currentValue.includes(item.code));
    this.multiChoiceListModalComponent.open(selectedData, this.listField);
  }
}
