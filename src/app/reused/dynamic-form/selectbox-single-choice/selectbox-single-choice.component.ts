import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ParentCmbUIModel } from '@app/reused/shared/models/popup.model';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'dynamic-form-single-choice',
  templateUrl: './selectbox-single-choice.component.html',
  styleUrls: ['./selectbox-single-choice.component.scss']
})
export class DynamicSelectboxSingleChoiceComponent implements OnInit {

  @Input() title: string;
  @Input() apiUrl: string;
  @Input() currentValue: any;
  @Input() formData: any;
  @Input() parentCmbUI: ParentCmbUIModel;
  @Input() dataSource: any;
  @Output() onSelect = new EventEmitter<any>();
  @Output() onSelectItem = new EventEmitter<any>();
  //{MainApiURL}/Ward/of?parentCode={parentCode}
  dropdownData: any = [];
  url: string = "";
  subscription: Subscription;
  selectedValue: any = "";
  constructor(private fieldsService: FieldsService, private pubSubService: PubSubService) {
    this.subscription = this.pubSubService.onSelectSelectboxSubjectEvent.subscribe(data => {
      this.formData = data;
      this.url = this.apiUrl;
      if (this.parentCmbUI.code && this.formData[this.parentCmbUI.code]) {
        this.url = this.apiUrl.replace(`{${this.parentCmbUI.queryParam}}`, this.formData[this.parentCmbUI.code].value);
        this.loadData();
      }
    });
  }

  ngOnInit(): void {
    if (!this.title) this.title = "global_selectbox-title";
    if (!this.currentValue) this.currentValue = "";
    this.url = this.apiUrl;
    if (this.parentCmbUI?.code && this.formData[this.parentCmbUI?.code]) {
      this.url = this.apiUrl.replace(`{${this.parentCmbUI.queryParam}}`, this.formData[this.parentCmbUI.code].value);
    }
    this.loadData();
  }

  ngOnChanges(): void {
    if (!this.url || this.url !== this.apiUrl) {
      this.dropdownData = [];
      this.url = this.apiUrl;
      this.loadData();
    }
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  onChange($event) {
    // let id = $event.target.value;
    let id = this.selectedValue.code;
    this.onSelect.emit(id);
    this.onSelectItem.emit(this.selectedValue);
  }

  loadData() {
    if (this.dataSource) {
      this.dropdownData = this.dataSource;
      this.selectedValue = this.currentValue == '' ? this.currentValue : this.dropdownData.find(element => element.code == this.currentValue);
      return;
    }

    if (!this.url) {
      this.dropdownData = [];
      return;
    }

    this.fieldsService.getSelectboxForPopupEditor(this.url).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.dropdownData = result.data;
        this.selectedValue = this.currentValue == '' ? this.currentValue : this.dropdownData.find(element => element.code == this.currentValue);
      }
    })
  }
}
