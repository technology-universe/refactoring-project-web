import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';

@Component({
  selector: 'searchable-selectbox-single-choice',
  templateUrl: './searchable-selectbox-single-choice.component.html',
  styleUrls: ['./searchable-selectbox-single-choice.component.scss']
})
export class SearchableSelectboxSingleChoiceComponent implements OnInit {

  @Input() apiUrl: string;
  @Input() currentValue: string;
  @Input() searchId: any;
  @Input() title: string;
  @Input() disabled: boolean;

  @Output() onSelect = new EventEmitter<any>();

  searchKey: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface =  {};
  showingData: any = [];
  firstTitle: string = "";

  constructor(private fieldsService: FieldsService) {
  }

  ngOnInit(): void {
    if (typeof this.disabled != "boolean") this.disabled = false;
    if (!this.title) this.title = "global_selectbox-title";
    if (typeof this.searchId != "string") this.searchId = "SearchableSelectbox";
    this.firstTitle = this.title;
    this.loadData(this.searchKey);
  }

  onClickDropdown(){
    this.searchKey = "";
    let inputElm = document.getElementById(this.searchId) as HTMLInputElement;
    inputElm.value = this.searchKey;
  }

  selectedRow(data){
    this.title = data.name;
    // this.onSelect.emit({
    //   id: data.id,
    //   data: data
    // })
    this.onSelect.emit(data.code)
  }

  onKeyUpSearch($event){
    this.searchKey = decodeURIComponent($event.search_string);
    this.loadData(this.searchKey);
  }

  refresh(){
    this.title = this.firstTitle;
  }

  loadData(searchKey: string){
    try {
      let searchableApiURL = this.apiUrl;
      if (searchKey) {
        if (searchableApiURL.includes("?")) searchableApiURL = searchableApiURL + "&searchKey=" + searchKey;
        else searchableApiURL = searchableApiURL + "?searchKey=" + searchKey;
      }
      this.fieldsService.getSelectboxForPopupEditor(searchableApiURL).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          if (this.currentValue) {
            for (let data of this.showingData) {
              if (data.code === this.currentValue) {
                this.title = data.name;
                break;
              }
            }
          }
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

}
