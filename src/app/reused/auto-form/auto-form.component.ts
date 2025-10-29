import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { Basic } from '@core/lib/basic';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { environment } from '@env/environment';
import { DatePipe } from '@angular/common';
import { isHGI } from '@app/core/lib/check-province-code';
import { BaseUploadFileOutputModel } from '../base-upload-file/base-upload-file.model';
import { BaseApiService } from '@app/core/services/dynamic/base-api.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { takeUntilDestroyed } from '@app/core/utils/take-until-destroyed';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'auto-form',
  templateUrl: './auto-form.component.html',
  styleUrls: ['./auto-form.component.scss'],
})
export class AutoFormComponent implements OnInit {
  @Input() disabled: boolean = false;
  @Input() data: object;
  @Input() isCreatePage: boolean;
  @Input() objId: string | undefined;
  @Input() hasPreventEdit: boolean = false;
  @Input() isReadOnly: boolean = false;
  @Input() numberOfColumns: number = 1;
  @Output() onFormChange = new EventEmitter<object>();
  @Output() onClickGeoPoint = new EventEmitter<object>();

  API_SYSTEM = environment.SYSTEM_API_URL;

  isHGI = isHGI;
  dataKeyValuePairs: any = [];
  unitField: any = {};
  formattedViewValue: string = '';
  baseUploadFileOutputs: BaseUploadFileOutputModel[] = [];

  constructor(
    private pubSubService: PubSubService,
    private _datePipe: DatePipe,
    private _toastrService: ToastrService,
    private translate: TranslateService,
    private baseApiService: BaseApiService
  ) {}

  ngOnInit(): void {
    if (!this.data) this.data = {};
    if (typeof this.isCreatePage != 'boolean') this.isCreatePage = true;
    this.dataKeyValuePairs = Object.entries(this.data).map(([key, value]) => ({
      key,
      value,
    }));
  }

  orderBySeqNumber = (old, nw) => {
    if (old.value?.seqNumber > nw.value?.seqNumber) {
      return 1;
    } else {
      return -1;
    }
  };

  isInputDisabled(item) {
    if (this.disabled) return this.disabled;

    if (this.hasPreventEdit) {
      return item.value.preventEdit === 1;
    } else {
      return false;
    }
  }

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this.data);
  }

  validate(
    type: string,
    value,
    maxSize: number,
    minSize: number,
    maxValue: string,
    minValue: string
  ) {
    return AutoFormRegex.AutoValidate(
      type,
      value,
      maxSize,
      minSize,
      maxValue,
      minValue
    );
  }

  onSelect($event, item) {
    // const valueField = item?.value?.valueField;
    // item.value.object = $event;
    // item.value.value = $event
    //   ? $event?.[valueField] ?? $event.id ?? $event.Id
    //   : $event;
    item.value.value = $event;
    this.onChangeSelectbox();
  }

  getInvalidErrorMessageDateTime(target: HTMLInputElement) {
    const isInvalidDateTime =
      !target.value && target.validationMessage?.length > 0;
    return isInvalidDateTime ? ' không hợp lệ' : '';
  }

  onValidateDateTime(target: HTMLInputElement, item) {
    if (!target.value) {
      item.value.value = target.value;
      return;
    }

    const targetValue = new Date(target.value);
    if (isNaN(targetValue.getTime())) {
      target.value = item.value.value;
      return;
    }

    if (target.min) {
      const minValue = new Date(target.min);
      if (targetValue < minValue) {
        target.value = item.value.value;
        return;
      }
    }

    if (target.max) {
      const maxValue = new Date(target.max);
      if (targetValue > maxValue) {
        target.value = item.value.value;
        return;
      }
    }

    item.value.value = target.value;
    this.onFormChange.emit(this.data);
  }

  onBlurValidateDateTime(target: HTMLInputElement, item) {
    if (!target.value) {
      target.value = null;
      item.value.value = null;
      return;
    }

    const targetValue = new Date(target.value);
    if (isNaN(targetValue.getTime())) {
      target.value = item.value.value;
      return;
    }

    if (target.min) {
      const minValue = new Date(target.min);
      if (targetValue < minValue) {
        target.value = item.value.value;
        return;
      }
    }

    if (target.max) {
      const maxValue = new Date(target.max);
      if (targetValue > maxValue) {
        target.value = item.value.value;
        return;
      }
    }

    item.value.value = target.value;
    this.onFormChange.emit(this.data);
  }

  onChangeInput(item: any) {
    if (item.value.regex === 'CODE') {
      item.value.value = item.value.value.toUpperCase();
    }
    this.onFormChange.emit(this.data);
  }

  onChangeSelectbox() {
    setTimeout(() => {
      this.onFormChange.emit(this.data);
      this.pubSubService.onSelectSelectboxPub(this.data);
    }, 100);
  }

  onClick() {
    this.onClickGeoPoint.emit();
  }

  checkConstraintFieldByAnother(parent: string, condition: string): boolean {
    if (!parent) return true;
    else {
      let checkValueArr = [];
      if (Basic.checkValidJSONString(condition))
        checkValueArr = JSON.parse(condition);
      if (!checkValueArr.length) return true;

      const parentItem = this.data?.[parent];
      const parentValue = parentItem?.value;
      const fullValue =
        parentItem?.dropdownData?.find((item) => item.id === parentValue) ??
        parentItem?.object;
      const isValid = checkValueArr?.some(
        (val) => fullValue?.code === val || parentValue === val
      );
      return isValid;
    }
  }

  getUnitField(key: string): boolean {
    this.unitField = this.dataKeyValuePairs.find(
      (subItem) => subItem?.value?.parentMeasureCmbUI?.parentComponentUI === key
    );
    return this.unitField;
  }

  onSelectUnitField(event, unitFieldCode): void {
    if (!unitFieldCode) return;
    this.data[unitFieldCode].value = event?.id;
    this.onChangeSelectbox();
  }

  getApiUrlComponent(item) {
    if (item?.key?.toLowerCase() === 'district') {
      return item.value.apiUrl.replace(
        '{provinceCode}',
        environment.PROVINCE_CODE
      );
    }
    return item.value.apiUrl;
  }

  getMaxMinDateTime(maxMinDateTimeField) {
    if (!maxMinDateTimeField) return;
    return (
      this.data?.[maxMinDateTimeField]?.value ??
      this._datePipe.transform(new Date(), 'yyyy-MM-dd')
    );
  }

  formatValue(value: any, type: string): string {
    if (value == null) return '';
    const num = Number(value);
    if (isNaN(num)) return value.toString();

    if (['double', 'float', 'decimal'].includes(type)) {
      return num.toString().replace('.', ',');
    }
    return num.toString();
  }
  updateValue(item: any, newValue: string) {
    item.value.value = newValue ? String(newValue.replace(',', '.')) : '';
  }

  onSaveBaseUploadFile($event: BaseUploadFileOutputModel | undefined) {
    if (!$event) return;
    const index = this.baseUploadFileOutputs.findIndex((f) => f.fileTypeCode === $event.fileTypeCode);
    if (index === -1) {
      this.baseUploadFileOutputs.push($event);
    }
    else {
      this.baseUploadFileOutputs[index] = $event;
    }
  }

  processBaseUploadFile(objId: string) {
    this.baseUploadFileOutputs.forEach(obj => {
      this.callApiUploadFile(obj, objId);
    });
  }

  callApiUploadFile(output: BaseUploadFileOutputModel, objId: string) {
    if (output.addList.length <= 0 && output.deleteList.length <= 0) return;
    let files: File[] = [];
    let nameAlias = '';
    output.addList.forEach(obj => {
      if (obj.file) {
        files.push(obj.file as File);
        nameAlias += (obj.name ?? '') + '|';
      }
    });
    if (nameAlias != '') nameAlias = nameAlias.substring(0, nameAlias.length - 1);
    if (files.length > 0) {
      this.baseApiService.uploadFile(files, output.fileTypeCode, objId, nameAlias).pipe(takeUntilDestroyed(this)).subscribe({ next: (resp) => {
        let result = resp as ApiReturnModel;
        if (result.code === 0) {
          this._toastrService.error(this.translate.instant("global_upload_file_success"));
        } else {
          this._toastrService.error(result.message);
        }
      },error: err => {
        this._toastrService.error(err.message);
      }});
    }
    if (output.deleteList.length > 0) {
      this.baseApiService.deleteMultiple(this.API_SYSTEM, 'SysFile', output.deleteList, '?fileTypeCode=' + output.fileTypeCode).pipe(takeUntilDestroyed(this)).subscribe({ next: (resp) => {
        let result = resp as ApiReturnModel;
        if (result.code !== 0) {
          this._toastrService.error(result.message);
        }
      },error: err => {
        this._toastrService.error(err.message);
      }});
    }
  }
}
