import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { Basic } from '@core/lib/basic';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { environment } from '@env/environment';
import { DrawType } from '@app/core/map/enums/drawType';
import { isHGI } from '@app/core/lib/check-province-code';

@Component({
  selector: 'dynamic-auto-form',
  templateUrl: './auto-form.component.html',
  styleUrls: ['./auto-form.component.scss']
})
export class DynamicAutoFormComponent implements OnInit {
  @Input() data: object;
  @Input() isCreatePage: boolean;
  @Input() hasPreventEdit: boolean = false;
  @Output() onFormChange = new EventEmitter<object>();
  
  isHGI = isHGI;
  drawType = DrawType;
  dataKeyValuePairs: any = [];
  unitField: any = {};

  constructor(private pubSubService: PubSubService) {
  }

  ngOnInit(): void {
    if (!this.data) this.data = {};
    if (typeof this.isCreatePage != "boolean") this.isCreatePage = true;
    this.dataKeyValuePairs = Object.entries(this.data).map(([key, value]) => ({key, value}));
  }

  orderBySeqNumber = (old, nw) => {
    if( old.value.seqNumber > nw.value.seqNumber){
      return 1
    } else {
      return -1
    }
  }

  isInputDisabled(item) {
    if (this.hasPreventEdit) {
      return item.value.preventEdit === 1;
    } else {
      return false;
    }
  }

  checkFirstInputKey(key: string){
    return AutoFormProcess.checkFirstInputKey(key, this.data);
  }

  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }

  onSelect($event, item) {
    item.value.object = $event;
    item.value.value = $event?.code ?? $event?.Code;
  }

  onChangeInput(){
    this.onFormChange.emit(this.data);
  }

  onChangeSelectbox(){
    this.onFormChange.emit(this.data);
    this.pubSubService.onSelectSelectboxPub(this.data);
  }

  onGetCoord($event, item) {
    const point = $event;
    if (point?.shape === DrawType.Point && (!point?.district?.code || !point?.ward?.code)) {
      return;
    }

    const coordinates = point?.shape?.coordinates;
    if (!coordinates?.length) {
      return;
    }
    
    item.value.value = {
      coordinates: coordinates
    };
    this.onFormChange.emit(this.data);
  }

  checkConstraintFieldByAnother(parent: string, condition: string) :boolean{
    if (!parent) return true;
    else {
      let checkValueArr = []
      if (Basic.checkValidJSONString(condition)) checkValueArr = JSON.parse(condition);
      if (!checkValueArr.length) return true
      else {
        let bool = false;
        for (let val of checkValueArr) {
          if (this.data[parent] && this.data[parent].value === val) {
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
    this.data[unitField.key].value = event?.code;
  }  

  getApiUrlComponent(item) {
    if (item?.key?.toLowerCase() === 'district') {
      return item.value.apiUrl.replace('{provinceCode}', environment.PROVINCE_CODE);
    }
    return item.value.apiUrl;
  }

  handleUploadFile($event, target) {
    target.value = $event?.[0]?.downloadFileURI;
  }

  handleDeleteFile($event, target) {
    target.value = null;
  }
}
