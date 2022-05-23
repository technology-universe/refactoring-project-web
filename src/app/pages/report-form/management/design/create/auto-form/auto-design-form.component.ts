import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { Basic } from '@core/lib/basic';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';

@Component({
  selector: 'auto-design-form',
  templateUrl: './auto-design-form.component.html',
  styleUrls: ['./auto-design-form.component.scss']
})
export class AutoDesignFormComponent implements OnInit {
  @Input() data: object;
  @Input() isCreatePage: boolean;
  @Output() onFormChange = new EventEmitter<object>();
  @Output() onClickGeoPoint = new EventEmitter<object>();

  dataKeyValuePairs: any = [];
  unitField: any = {};

  constructor(private pubSubService: PubSubService) {
  }

  ngOnInit(): void {
    if (!this.data) this.data = {};
    if (typeof this.isCreatePage != "boolean") this.isCreatePage = true;

    this.dataKeyValuePairs = Object.entries(this.data).map(([key, value]) => ({ key, value }));
  }

  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1
    } else {
      return -1
    }
  }

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this.data);
  }

  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }

  onChangeInput() {
    this.onFormChange.emit(this.data);
  }

  onChangeSelectbox() {
    this.onFormChange.emit(this.data);
    this.pubSubService.onSelectSelectboxPub(this.data);
  }

  onClick() {
    this.onClickGeoPoint.emit();
  }

  checkConstraintFieldByAnother(parent: string, condition: string): boolean {
    if (!parent) return true;
    else {
      let checkValueArr = []
      if (Basic.checkValidJSONString(condition)) checkValueArr = JSON.parse(condition);
      if (!checkValueArr.length) return true
      else {
        let bool = false;
        for (let val of checkValueArr) {
          if (this.data[parent].value === val) {
            bool = true;
            break;
          }
        }
        return bool;
      }
    }
  }

  getUnitField(key: string): boolean {
    this.unitField = this.dataKeyValuePairs.find(subItem => subItem?.value?.parentMeasureCmbUI?.parentComponentUI === key);
    return this.unitField;
  }

  onSelectUnitField(event, unitField): void {
    if (!unitField?.key) return;
    this.data[unitField.key].value = event;
  }

  handleControlDragStart(event) {
    console.log('handleDragStart', event.target);
    event.target.classList.add('dragging');
  }

  handleControlDragEnd(event) {
    console.log('handleDragEnd', event.target);
    event.target.classList.remove('dragging');
  }
}
