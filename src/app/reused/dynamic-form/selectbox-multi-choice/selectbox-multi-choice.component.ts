import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';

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

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  // dropdownData: any = [];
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
    // if (this.mainApiUrl !== this.apiUrl) {
    //   this.dropdownData = [];
    //   this.showingData = [];
    //   this.returnData = this.currentValue ? this.currentValue : [];
    //   this.mainApiUrl = this.apiUrl;
    //   this.loadData(this.searchKey);
    // }

    // if (this.dataSource?.length && !this.apiUrl) {
    //   this.returnData = this.currentValue ? this.currentValue : [];
    //   this.loadData(this.searchKey);
    // }

    this.returnData = this.currentValue ? this.currentValue : [];
    this.loadData(this.searchKey);
  }

  ngAfterViewInit() {
    // this.mainApiUrl = this.apiUrl;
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
    for (let item of this.dataSource) {
      let name = item.name as string;
      if (name.toLowerCase().includes(searchKey.toLowerCase())) this.showingData.push(item);
    }
    
    // if (this.dataSource?.length && !this.apiUrl) {
    //   // this.dropdownData = this.dataSource;
    //   this.showingData = [];
    //   for (let item of this.dataSource) {
    //     let name = item.name as string;
    //     if (name.toLowerCase().includes(searchKey.toLowerCase())) this.showingData.push(item);
    //   }
    //   return;
    // }

    // this.mainApiUrl = this.mainApiUrl?.replace("&searchKey=", "")?.replace("?searchKey=", "");
    // if (this.mainApiUrl?.includes("?")) this.apiUrl = this.mainApiUrl + "&searchKey=" + searchKey;
    // else this.apiUrl = this.mainApiUrl + "?searchKey=" + searchKey;

    // this.fieldsService.getSelectboxForPopupEditor(this.apiUrl).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.dropdownData = result.data;
    //     this.showingData = result.data;
    //   }
    // })
  }

  onClickDropdown() {
    // this.showingData = this.dropdownData;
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
