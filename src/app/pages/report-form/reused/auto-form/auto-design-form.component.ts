import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { Basic } from '@core/lib/basic';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'auto-design-form',
  templateUrl: './auto-design-form.component.html',
  styleUrls: ['./auto-design-form.component.scss']
})
export class AutoDesignFormComponent implements OnInit {
  @Input() data: object;
  @Input() isDesign: boolean = true;
  @Output() onFormChange = new EventEmitter<object>();
  @Output() onClickGeoPoint = new EventEmitter<object>();
  @Output() onMoveField = new EventEmitter<object>();
  @Output() onDragEndField = new EventEmitter<object>();
  @Output() onCustomField = new EventEmitter<object>();
  @Output() onDeleteField = new EventEmitter<object>();
  @Output() onResizeField = new EventEmitter<object>();

  dataKeyValuePairs: any = [];
  unitField: any = {};

  constructor(private pubSubService: PubSubService) {
  }

  ngOnInit(): void {
    if (!this.data) this.data = {};
    if (typeof this.isDesign != "boolean") this.isDesign = true;

    this.dataKeyValuePairs = Object.entries(this.data).map(([key, value]) => ({ key, value }));
  }

  ngOnChanges() {
    console.log(this.data);
  }

  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber) {
      if (old.value.seqNumber > nw.value.seqNumber) {
        return 1
      } else {
        return -1
      }
    } else {
      if (old.value.seqNum > nw.value.seqNum) {
        return 1
      } else {
        return -1
      }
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
    console.log(this.data);
  }

  onChangeSelectbox() {
    this.onFormChange.emit(this.data);
    this.pubSubService.onSelectSelectboxPub(this.data);
    console.log(this.data);
  }

  onClick() {
    this.onClickGeoPoint.emit();
  }

  handleFormDragOver(event) {
    this.onMoveField.emit(event);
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

  handleControlDragStart(event, index) {
    event.target.classList.add('dragging');
  }

  handleControlDragEnd(event, index) {
    event.target.classList.remove('dragging');
    this.onDragEndField.emit({ event, index });
  }

  edit(data) {
    this.onCustomField.emit(data.key);
  }

  delete(data) {
    this.onDeleteField.emit(data.key);
  }

  handleIncreaseClick(event, data) {
    // const parentElement = event.target.closest('.draggable');
    // this.resizeColGrid(parentElement, true, 1);
    this.onResizeField.emit({ data: data, step: 1 });
  }

  handleDecreaseClick(event, data) {
    // const parentElement = event.target.closest('.draggable');
    // this.resizeColGrid(parentElement, false, -1);
    this.onResizeField.emit({ data: data, step: -1 });
  }

  resizeColGrid(element: HTMLElement, increase: boolean, delta: number) {
    if (!delta) return;
    const classList = element.classList;
    const regex = /\d+/g;
    classList.forEach(classItem => {
      if (classItem.includes('col-')) {
        const matches = classItem.match(regex);

        if (!matches?.length) return;

        const oldSize = Number(matches[0]);

        if (increase && oldSize >= 12) return;
        if (!increase && oldSize <= 3) return;

        const newSize = Number(matches[0]) + delta;
        const newClassItem = classItem.replace(oldSize.toString(), newSize.toString());
        element.classList.replace(classItem, newClassItem);
      }
    });
  }

  isEmpty(object) {
    return Object.keys(object).length === 0
  }
}
