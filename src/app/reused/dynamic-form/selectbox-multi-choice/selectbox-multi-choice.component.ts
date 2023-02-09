import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FieldsService } from '@core/services/fields/fields.service';

@Component({
  selector: 'dynamic-form-multi-choice',
  templateUrl: './selectbox-multi-choice.component.html',
  styleUrls: ['./selectbox-multi-choice.component.scss']
})
export class DynamicSelectboxMultiChoiceComponent implements OnInit {
  @Input() apiUrl: string;
  @Input() searchId: string;
  @Input() currentValue: any;
  @Input() title: string;
  @Input() dataSource: any;
  @Output() onSelect = new EventEmitter<any>();

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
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

  ngOnChanges(): void {
    this.returnData = this.currentValue ? this.currentValue : [];
    this.loadData(this.searchKey);
  }

  ngAfterViewInit() {
    this.loadData(this.searchKey);
  }

  checkCheckbox(code: string) {
    let data;

    for (let i of this.returnData) {
      if (code === i) data = code
    }

    if (data) return true;
    else return false;
  }

  onCheck(data, isCheck: boolean) {
    let code = data.code;
    if (isCheck) {
      this.returnData.push(code)
    } else {
      const index = this.returnData.findIndex(element => element === code);
      if (index >= 0) {
        this.returnData.splice(index, 1);
      }
      // this.returnData = Basic.removeItem(this.returnData, code)
    }
    this.onSelect.emit(this.returnData);
  }

  loadData(searchKey: string) {    
    this.showingData = [];

    if (!this.dataSource) return;

    for (let item of this.dataSource) {
      let name = item.name as string;
      if (name.toLowerCase().includes(searchKey?.toLowerCase())) this.showingData.push(item);
    }
  }

  onClickDropdown() {
    this.showingData = this.dataSource;
  }

  onKeyUpSearch($event) {
    this.searchKey = $event.search_string;
    this.loadData(this.searchKey);
  }

  showingCodeOrBusiCode(data) {
    let code = "";
    code = data.businessCode ? data.businessCode : data.code;
    return code;
  }
}
