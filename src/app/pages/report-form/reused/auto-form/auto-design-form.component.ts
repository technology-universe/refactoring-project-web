import { Component, OnInit, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { Basic } from '@core/lib/basic';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';

@Component({
  selector: 'auto-design-form',
  templateUrl: './auto-design-form.component.html',
  styleUrls: ['./auto-design-form.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class AutoDesignFormComponent implements OnInit {
  @Input() data: object;
  @Input() dataSourceStore: any;
  @Input() isDesign: boolean = true;
  @Output() onFormChange = new EventEmitter<object>();
  @Output() onClickGeoPoint = new EventEmitter<object>();
  @Output() onMoveField = new EventEmitter<object>();
  @Output() onDragEndField = new EventEmitter<object>();
  @Output() onCustomField = new EventEmitter<object>();
  @Output() onDeleteField = new EventEmitter<object>();
  @Output() onResizeField = new EventEmitter<object>();

  constructor(private pubSubService: PubSubService) {
  }

  ngOnInit(): void {
    if (!this.data) this.data = {};
    if (typeof this.isDesign != "boolean") this.isDesign = true;
  }

  //#region Events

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

  handleFormDragOver(event) {
    this.onMoveField.emit(event);
  }

  handleControlDragStart(event, index) {
    event.target.classList.add('dragging');
  }

  handleControlDragEnd(event, index) {
    event.target.classList.remove('dragging');
    this.onDragEndField.emit({ event, index });
  }

  handleIncreaseClick(event, data) {
    this.onResizeField.emit({ data: data, step: 1 });
  }

  handleDecreaseClick(event, data) {
    this.onResizeField.emit({ data: data, step: -1 });
  }

  //#endregion

  //#region Methods

  edit(data) {
    this.onCustomField.emit(data.key);
  }

  delete(data) {
    this.onDeleteField.emit(data.key);
  }

  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber) {
      const oldValue = Number(old.value.seqNumber);
      const newValue = Number(nw.value.seqNumber);
      if (oldValue > newValue) {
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

  getDataSource(url) {
    if (!this.dataSourceStore) return [];
    const result = this.dataSourceStore.find(element => element.url === url);
    return result?.data;
  }

  //#endregion
}
