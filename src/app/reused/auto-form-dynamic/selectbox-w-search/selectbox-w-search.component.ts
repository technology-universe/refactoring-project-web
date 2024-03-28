import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@core/lib/basic';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ParentCmbUIModel } from '@app/reused/shared/models/popup.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { Subscription } from 'rxjs';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';

@Component({
  selector: 'auto-form-selectbox-w-search',
  templateUrl: './selectbox-w-search.component.html',
  styleUrls: ['./selectbox-w-search.component.scss']
})
export class SelectboxSingleChoiceSearchComponent implements OnInit {

  @Input() apiUrl: string;
  @Input() currentValue: string;
  @Input() formData: any;
  @Input() parentCmbUI: ParentCmbUIModel;

  @Input() searchId: any;
  @Input() title: string;
  @Input() disabled: boolean;
  @Input() valueAll: boolean = false;
  @Input() set inputAllValue(value: any) {
    if (value) {
      this.itemAllValue = value;
    }
  }
  @Output() onSelect = new EventEmitter<any>();

  searchKey: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  showingData: any = [];
  firstTitle: string = "";

  itemAllValue = {
    code: "",
    value: "",
    name: "Tất cả"
  };
   //{MainApiURL}/Ward/of?parentCode={parentCode}
  dropdownData: any = [];
  url: string = "";
  subscription: Subscription;

  constructor(private fieldsService: FieldsService, private pubSubService: PubSubService) { 
    this.subscription = this.pubSubService.onSelectSelectboxSubjectEvent.subscribe(data=>{
      this.formData = data;
      this.url = this.apiUrl;
      if (this.parentCmbUI.code && this.formData[this.parentCmbUI.code]) {
        this.url = this.apiUrl.replace(`{${this.parentCmbUI.queryParam}}`, this.formData[this.parentCmbUI.code].value);
        this.loadData();
      }
    });
  }

  ngOnInit(): void {
    if (typeof this.disabled != "boolean") this.disabled = false;
    if (!this.searchId) this.searchId = Basic.uuidGenerator();
    else this.searchId = this.searchId + Basic.uuidGenerator();

    if (!this.title) this.title = "global_selectbox-title";
    this.firstTitle = this.title;
    if (!this.currentValue) this.currentValue = "";
    this.url = this.apiUrl;
    if (this.parentCmbUI.code && this.formData[this.parentCmbUI.code]) {
      this.url = this.apiUrl.replace(`{${this.parentCmbUI.queryParam}}`, this.formData[this.parentCmbUI.code].value);
    }
    this.loadData();
  }  

  loadData(){
    let url = AutoFormProcess.updateQueryStringParameter(this.url, 'sortBy', 'name');
    url = AutoFormProcess.updateQueryStringParameter(url, 'sortOrder', 'asc');
    this.fieldsService.getSelectboxForPopupEditor(url).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.dropdownData = result.data;
        const titleItem = this.dropdownData.find(element => element?.code === this.currentValue || element?.Code === this.currentValue);
        this.title = titleItem?.name ?? titleItem?.Name ?? this.firstTitle;
      }
    })
  }

  onClickDropdown() {
    this.searchKey = "";
    let inputElm = document.getElementById(this.searchId) as HTMLInputElement;
    inputElm.value = this.searchKey;
    this.showingData = (this.valueAll) ? [this.itemAllValue, ...this.dropdownData] : this.dropdownData;
  }

  // onChange($event) {
  //   let id = $event.target.value;
  //   let data;
  //   for (let item of this.dropdownData) {
  //     if (item.id === id) data = item;
  //   }
  //   this.onSelect.emit(id);
  // }

  selectedRow(data) {
    this.title = data.name ?? data?.Name;
    this.onSelect.emit(data);
  }

  onKeyUpSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    if (this.searchKey !== "") this.searchData(this.searchKey);
    else this.showingData = this.dropdownData;
  }

  searchData(key: string) {
    this.showingData = [];
    for (let item of this.dropdownData) {
      let name = (item.name ?? item?.Name) as string;
      if (name.toLowerCase().includes(key.toLowerCase())) this.showingData.push(item);
    }
  }

  refresh() {
    this.title = this.firstTitle;
  }
}
