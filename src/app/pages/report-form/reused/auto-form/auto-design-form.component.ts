import { Component, OnInit, Input, Output, EventEmitter, ViewEncapsulation, SimpleChanges } from '@angular/core';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { Basic } from '@core/lib/basic';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { FieldsService } from '@app/core/services/fields/fields.service';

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
  @Output() onEditField = new EventEmitter<object>();
  @Output() onDeleteField = new EventEmitter<object>();
  @Output() onResizeField = new EventEmitter<object>();

  constructor(
    private fieldsService: FieldsService,
    private pubSubService: PubSubService
  ) {
  }

  ngOnInit(): void {
    if (!this.data) this.data = {};
    if (typeof this.isDesign != "boolean") this.isDesign = true;
    
  }

  ngOnChanges(change: SimpleChanges): void {
    this.getAllDataSource();
  }

  //#region Events

  onChangeInput() {
    this.onFormChange.emit(this.data);
  }

  onChangeSelectbox(event) {
    this.clearValueChild(event);
    this.getAllDataSource();
    this.onFormChange.emit(this.data);
    this.pubSubService.onSelectSelectboxPub(this.data);
  }

  onChangeMultiSelectbox(event) {
    console.log("After transform:", JSON.parse(JSON.stringify(this.data)));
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
    this.onEditField.emit(data.key);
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

  validateSubmit(target, type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    const errorMessage = this.validate(type, value, maxSize, minSize, maxValue, minValue);
    target.errorMessage = errorMessage ? `${target.name} ${errorMessage}` : undefined;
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

  getDataSource(url: string, idFieldParent: string = '') {
    if (!this.dataSourceStore) return [];

    if (idFieldParent) {
      const result = this.dataSourceStore.find(element => element.idFieldParent === idFieldParent);
      return result?.data;
    }

    const result = this.dataSourceStore.find(element => element.url === url);
    return result?.data;
  }

  clearValueChild(idFieldParent: string) {
    for (const key in this.data) {
      if (Object.prototype.hasOwnProperty.call(this.data, key)) {
        const element = this.data[key];
        if (element.idFieldParent === idFieldParent) {
          element.value = "";
          this.clearValueChild(key);
        }
      }
    }
  }

  getApiUrl(url: string, idFieldParent) {
    if (!idFieldParent) return url;

    const valueFieldParent = this.data[idFieldParent]?.value?.code || this.data[idFieldParent]?.value;

    if (!valueFieldParent) return '';

    const apiUrl = url
      .replace('District', 'District/of/' + valueFieldParent)
      .replace('Ward', 'Ward/of/' + valueFieldParent);
    return apiUrl;
  }

  async getAllDataSource() {
    for (const key in this.data) {
      if (Object.prototype.hasOwnProperty.call(this.data, key)) {
        const element = this.data[key];
        
        if (element.type === 'single-combobox' || element.type === 'multi-combobox' || element.type === 'ArrayObjType') {
          let apiUrl = element.dataSourceApiL1 || element.apiUrl;

          let item;
          if (element.idFieldParent) {
            item = this.dataSourceStore.find(ele => ele.idFieldParent === element.idFieldParent);

            const valueFieldParent = this.data[element.idFieldParent]?.value?.code;

            if (!valueFieldParent && item) {
              item.data = [];
              item.url = apiUrl;
              continue;
            }

            apiUrl = apiUrl
              .replace('District', 'District/of/' + valueFieldParent)
              .replace('Ward', 'Ward/of/' + valueFieldParent);
          }

          if (!apiUrl || this.dataSourceStore.some(element => element.url === apiUrl)) continue;

          try {
            const result = await this.fieldsService.getSelectboxForPopupEditor(apiUrl).toPromise();
            if (result['code'] !== 0) continue;
            if (item) {
              item.data = result['data'];
              item.url = apiUrl;
            } else {
              this.dataSourceStore.push({
                url: apiUrl,
                data: result['data'],
                idFieldParent: element.idFieldParent
              });
            }
          } catch (error) {

          }
        }
      }
    }
  }

  //#endregion
}
