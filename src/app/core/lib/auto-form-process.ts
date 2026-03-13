import { DatePipe } from '@angular/common';
import { inject, Injectable, InjectionToken, Injector } from '@angular/core';
import { Basic } from '@core/lib/basic';
import {
  AutoFormDataModel,
  ParentCmbUIModel,
  ParentMeasureCmbUIModel,
} from '@reused/shared/models/popup.model';
import {
  LayerFieldsModel,
  DataRequirementResultModel,
} from '@shared/models/layerlist.model';
import { AutoFormRegex } from './auto-form-regex';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

export class AutoFormProcess {
  public static FormatToShowing(
    data: any,
    isCreateForm: boolean,
    objFields: LayerFieldsModel[],
    notShowingFields: string[],
    notShowingTextView: boolean = false
  ) {
    let returnData = {
      applyFields:
        objFields
          ?.filter(
            (field) =>
              field.required != 1 &&
              field.required != 3 &&
              field.code != 'Ward' &&
              field.code != 'District'
          )
          ?.map((field) => field.code) ?? [],
    };

    for (let field of objFields) {
      if (notShowingTextView) {
        if (field.componentUI === 'TextView') {
          notShowingFields.push(field.code.toLowerCase());
        }
      }
      if (checkShowingField(field.code, notShowingFields)) {
        const datePipe = new DatePipe('vi');

        let getParentCmbUI: ParentCmbUIModel = {
          code: '',
          queryParam: '',
        };

        let getParentMeasureCmbUI: ParentMeasureCmbUIModel = {
          isMeasureUnit: false,
          parentComponentUI: '',
        };

        let componentUI;
        let valueField;
        let filterFields;
        let displayFields;
        let headerFields;
        let cloneFields;
        let maxDateTimeField;
        let minDateTimeField;
        let preventInput;
        let defaultValue;
        let fileTypeCode;

        if (Basic.checkValidJSONString(field.extra)) {
          const json = JSON.parse(field.extra);
          const parentCmbUI = json?.parentCmbUI;
          const isMeasureUnit = json?.isMeasureUnit;
          const parentComponentUI = json?.parentComponentUI;
          componentUI = json?.componentUI;
          valueField = json?.valueField;
          filterFields = json?.filterFields;
          displayFields = Array.isArray(json?.displayFields)
            ? json?.displayFields
            : json?.displayFields?.split(',');
          headerFields = Array.isArray(json?.headerFields)
            ? json?.headerFields
            : json?.headerFields?.split(',');
          cloneFields = Array.isArray(json?.cloneFields)
            ? json?.cloneFields
            : json?.cloneFields?.split(',');
          maxDateTimeField = json?.maxDateTimeField;
          minDateTimeField = json?.minDateTimeField;
          preventInput = json?.preventInput;
          defaultValue = json?.defaultValue;
          fileTypeCode = json?.fileTypeCode;

          if (parentCmbUI) {
            getParentCmbUI = parentCmbUI;
          }

          if (isMeasureUnit && parentComponentUI) {
            getParentMeasureCmbUI = {
              isMeasureUnit: isMeasureUnit,
              parentComponentUI: parentComponentUI,
            };
          }
        }

        const normalFieldName = field.code;
        const camelCaseFieldName = Basic.lowercaseFirstLetter(field.code);
        const validValue =
          data?.[normalFieldName] ?? data?.[camelCaseFieldName];

        if (
          field.dataType === 'string' ||
          field.dataType === 'code' ||
          field.dataType === 'mail' ||
          field.dataType === 'phone' ||
          field.dataType === 'file'
        )
          returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm ? null : validValue,
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
            parentCode: field.parentCode ? field.parentCode : '',
            children: field.children ? field.children : [],
            parentCondition: field.parentCondition ? field.parentCondition : '',
            preventEdit:
              typeof field.preventEdit == 'number' ? field.preventEdit : 0,
            regex: field.validateRegex ? field.validateRegex : '',
            // : field.code.toUpperCase(),
            maxSize: typeof field.maxSize == 'number' ? field.maxSize : null,
            minSize: typeof field.minSize == 'number' ? field.minSize : null,
            maxValue: field.maxValue ? field.maxValue : '',
            minValue: field.minValue ? field.minValue : '',
            parentCmbUI: getParentCmbUI,
            parentMeasureCmbUI: getParentMeasureCmbUI,
            fieldSize: field.fieldSize,
            fileTypeCode: fileTypeCode
          } as AutoFormDataModel;

        if (field.componentUI == 'Combobox(SingleChoice)') {
          let value;
          if (isCreateForm) value = null;
          else
            value = validValue
              ? validValue?.[valueField ? valueField : 'id']
              : null;

          returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: value,
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
            children: field.children ? field.children : [],
            parentCode: field.parentCode ? field.parentCode : '',
            parentCondition: field.parentCondition ? field.parentCondition : '',
            preventEdit:
              typeof field.preventEdit == 'number' ? field.preventEdit : 0,
            regex: field.validateRegex ? field.validateRegex : '',
            maxSize: typeof field.maxSize == 'number' ? field.maxSize : null,
            minSize: typeof field.minSize == 'number' ? field.minSize : null,
            maxValue: field.maxValue ? field.maxValue : '',
            minValue: field.minValue ? field.minValue : '',
            parentCmbUI: getParentCmbUI,
            parentMeasureCmbUI: getParentMeasureCmbUI,
            fieldSize: field.fieldSize,
            valueField: valueField,
            filterFields: filterFields,
            displayFields: displayFields,
            headerFields: headerFields,
            cloneFields: cloneFields,
          } as AutoFormDataModel;
        }

        if (field.componentUI == 'Combobox(MultiChoice)') {
          let value;
          if (isCreateForm) {
            value = null;
          } else {
            let currentValue = validValue ? validValue : null;
            if (currentValue) {
              value = [];
              for (let item of currentValue) {
                value.push(item[valueField] ?? item.id);
              }
            } else {
              value = null;
            }
          }

          returnData[field.code] = {
            type: 'ArrayObjType',
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm ? null : value, //dạng string[]
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
            children: field.children ? field.children : [],
            parentCode: field.parentCode ? field.parentCode : '',
            parentCondition: field.parentCondition ? field.parentCondition : '',
            preventEdit:
              typeof field.preventEdit == 'number' ? field.preventEdit : 0,
            regex: field.validateRegex ? field.validateRegex : '',
            maxSize: typeof field.maxSize == 'number' ? field.maxSize : null,
            minSize: typeof field.minSize == 'number' ? field.minSize : null,
            maxValue: field.maxValue ? field.maxValue : '',
            minValue: field.minValue ? field.minValue : '',
            parentCmbUI: getParentCmbUI,
            parentMeasureCmbUI: getParentMeasureCmbUI,
            fieldSize: field.fieldSize,
            valueField: valueField,
            filterFields: filterFields,
            displayFields: displayFields,
            headerFields: headerFields,
            cloneFields: cloneFields,
          } as AutoFormDataModel;
        }

        if (field.componentUI == 'Buttons') {
          let value;
          if (isCreateForm) {
            value = null;
          } else {
            let currentValue = data[Basic.lowercaseFirstLetter(field.code)]
              ? data[Basic.lowercaseFirstLetter(field.code)]
              : null;
            if (currentValue) {
              value = [];
              for (let item of currentValue) {
                value.push(item.code);
              }
            } else {
              value = null;
            }
          }

          returnData[field.code] = {
            type: 'ArrayObjType',
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm ? null : value, //dạng string[]
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
            parentCode: field.parentCode ? field.parentCode : '',
            children: field.children ? field.children : [],
            parentCondition: field.parentCondition ? field.parentCondition : '',
            preventEdit:
              typeof field.preventEdit == 'number' ? field.preventEdit : 0,
            regex: field.validateRegex ? field.validateRegex : '',
            maxSize: typeof field.maxSize == 'number' ? field.maxSize : null,
            minSize: typeof field.minSize == 'number' ? field.minSize : null,
            maxValue: field.maxValue ? field.maxValue : '',
            minValue: field.minValue ? field.minValue : '',
            parentCmbUI: getParentCmbUI,
            parentMeasureCmbUI: getParentMeasureCmbUI,
            fieldSize: field.fieldSize,
          } as AutoFormDataModel;
        }

        if (
          field.dataType.includes('Shape') ||
          field.dataType === 'decimal' ||
          field.dataType === 'double' ||
          field.dataType === 'int' ||
          field.dataType === 'float'
        )
          returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm ? null : validValue,
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
            parentCode: field.parentCode ? field.parentCode : '',
            children: field.children ? field.children : [],
            parentCondition: field.parentCondition ? field.parentCondition : '',
            preventEdit:
              typeof field.preventEdit == 'number' ? field.preventEdit : 0,
            regex: field.validateRegex ? field.validateRegex : '',
            maxSize: typeof field.maxSize == 'number' ? field.maxSize : null,
            minSize: typeof field.minSize == 'number' ? field.minSize : null,
            maxValue: field.maxValue ? field.maxValue : '',
            minValue: field.minValue ? field.minValue : '',
            parentCmbUI: getParentCmbUI,
            parentMeasureCmbUI: getParentMeasureCmbUI,
            fieldSize: field.fieldSize,
          } as AutoFormDataModel;

        if (field.dataType === 'Date' || field.dataType === 'date') {
          const value = !defaultValue
            ? null
            : defaultValue === true
            ? datePipe.transform(new Date(), 'yyyy-MM-dd')
            : datePipe.transform(new Date(defaultValue), 'yyyy-MM-dd');

          returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm ? value : validValue?.substring(0, 10),
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
            children: field.children ? field.children : [],
            parentCode: field.parentCode ? field.parentCode : '',
            parentCondition: field.parentCondition ? field.parentCondition : '',
            preventEdit:
              typeof field.preventEdit == 'number' ? field.preventEdit : 0,
            regex: field.validateRegex ? field.validateRegex : '',
            maxSize: typeof field.maxSize == 'number' ? field.maxSize : null,
            minSize: typeof field.minSize == 'number' ? field.minSize : null,
            maxValue: field.maxValue ? field.maxValue : '',
            minValue: field.minValue ? field.minValue : '',
            parentCmbUI: getParentCmbUI,
            parentMeasureCmbUI: getParentMeasureCmbUI,
            fieldSize: field.fieldSize,
            maxDateTimeField: maxDateTimeField,
            minDateTimeField: minDateTimeField,
            preventInput: preventInput,
          } as AutoFormDataModel;
        }

        if (
          field.dataType === 'DateTime' ||
          field.dataType === 'time' ||
          field.dataType === 'Time'
        ) {
          const format =
            field.dataType?.toLowerCase() === 'time'
              ? 'HH:mm:ss'
              : 'yyyy-MM-dd HH:mm:ss';
          const value = !defaultValue
            ? null
            : defaultValue === true
            ? datePipe.transform(new Date(), format)
            : datePipe.transform(new Date(defaultValue), format);

          returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm
              ? value
              : Basic.DateTimeToDateTimeLocal(validValue),
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
            children: field.children ? field.children : [],
            parentCode: field.parentCode ? field.parentCode : '',
            parentCondition: field.parentCondition ? field.parentCondition : '',
            preventEdit:
              typeof field.preventEdit == 'number' ? field.preventEdit : 0,
            regex: field.validateRegex ? field.validateRegex : '',
            maxSize: typeof field.maxSize == 'number' ? field.maxSize : null,
            minSize: typeof field.minSize == 'number' ? field.minSize : null,
            maxValue: field.maxValue ? field.maxValue : '',
            minValue: field.minValue ? field.minValue : '',
            parentCmbUI: getParentCmbUI,
            parentMeasureCmbUI: getParentMeasureCmbUI,
            fieldSize: field.fieldSize,
            maxDateTimeField: maxDateTimeField,
            minDateTimeField: minDateTimeField,
            preventInput: preventInput,
          } as AutoFormDataModel;
        }
      }
    }
    return returnData;

    function checkShowingField(field: string, notShowingFields: string[]) {
      if (!field) return;
      if (notShowingFields.includes(field.toLowerCase())) return false;
      else return true;
    }
  }

  public static ProcessingDataToObject(data) {
    const obj = {};
    for (const [key, value] of Object.entries(data)) {
      const isHide = this.isHideByParentCondition(value, data);
      if (isHide) continue;

      let _value = value as any;
      if (!_value.componentUi || _value.componentUi == 'TextView') continue;
      else if (typeof _value === 'string') obj[key] = _value;
      else if (_value.componentUi == 'Combobox(SingleChoice)') {
        if (_value.object) {
          obj[key] = _value.object;
          continue;
        }

        if (_value.value) {
          if (key.toLowerCase() == 'nationality') {
            obj[key] = {
              code: _value.value,
              code2: _value.value,
            };
          } else {
            obj[key] = {
              [_value?.valueField ? _value?.valueField : 'id']: _value.value,
            };
          }
        } else {
          obj[key] = null;
        }
      } else if (
        _value.type == 'ArrayObjType' &&
        _value.componentUi == 'Combobox(MultiChoice)'
      ) {
        if (_value.objects) {
          obj[key] = _value.objects;
        } else if (_value.object) {
          obj[key] = _value.object;
        } else if (_value.value) {
          let stringArr = _value.value as string[];
          let arr = [];
          for (let i of stringArr) {
            arr.push({
              [_value?.valueField ? _value?.valueField : 'id']: i,
            });
          }
          obj[key] = arr;
        } else {
          obj[key] = null;
        }
      } else if (_value.componentUi == 'InputText') {
        obj[key] =
          _value.value?.length > 0
            ? Basic.trimAndRemoveDoubleSpace(_value.value)
            : null;
      } else if (
        _value.type == 'DateTime' ||
        _value.type == 'Date' ||
        _value.type == 'Time'
      ) {
        obj[key] = Basic.DateTimeLocalToDateTime(_value.value);
      } else {
        // obj[key] = _value.value ? _value.value + "" : "";
        obj[key] = _value.value;
      }
    }
    obj['applyFields'] = data?.applyFields;
    return obj;
  }

  public static ProcessingDataToObjectReportForm(data) {
    let obj = {};
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any;
      if (_value.componentUi == 'Combobox(SingleChoice)') {
        if (_value.value) {
          obj[key] = _value.value;
        } else {
          obj[key] = null;
        }
      } else if (
        _value.type == 'ArrayObjType' &&
        _value.componentUi == 'Combobox(MultiChoice)'
      ) {
        if (_value.value) {
          let stringArr = _value.value as string[];
          //chỉnh sửa chổ này cho hiển thị cả tên cho danh mục chọn nhiều
          // let arr = [];
          // for (let i of stringArr) {
          //   arr.push({
          //     code: i,
          //     
          //   });
          // }
          obj[key] = stringArr;
        } else {
          obj[key] = null;
        }
      } else if (_value.type == 'string' && _value.componentUi == 'InputText') {
        obj[key] = Basic.trimAndRemoveDoubleSpace(_value.value);
      } else if (_value.type == 'DateTime') {
        obj[key] = Basic.DateTimeLocalToDateTime(_value.value);
      } else {
        // obj[key] = _value.value ? _value.value + "" : "";
        obj[key] = _value.value;
      }
    }
    return obj;
  }

  public static checkFirstInputKey(key: string, data: any) {
    let focusInput: string[] = ['string', 'double', 'int', 'float'];
    let focusFieldKey = '';
    for (const [key, value] of Object.entries(data)) {
      if (focusInput.includes(value['type']?.toLowerCase())) {
        focusFieldKey = key;
        break;
      }
    }
    if (focusFieldKey == key) return true;
    else return false;
  }

  public static checkDataRequirement(data: object) {
    let isValidData = true;
    const requiredFields = [];
    const invalidFields = [];
    for (const value of Object.values(data)) {
      const isHide = this.isHideByParentCondition(value, data);
      if (isHide) continue;

      const type = typeof value.value;
      const val = type === 'string' ? value.value?.trim() : value.value;
      const required = Number(value.required);
      if (
        (required === 1 || required === 3) &&
        ((type !== 'number' && !val) || (type === 'number' && val == null))
      ) {
        isValidData = false;
        requiredFields.push(value.name);
      }

      const errorMessage = AutoFormRegex.AutoValidate(
        value.regex,
        val,
        value.maxSize,
        value.minSize,
        value.maxValue,
        value.minValue
      );
      if (errorMessage) {
        isValidData = false;
        invalidFields.push(value.name);
      }
    }
    const returnData = {
      isValid: isValidData,
      invalidFields: invalidFields,
      requiredFields: requiredFields,
    } as DataRequirementResultModel;

    return returnData;
  }

  public static formatTextArea(text: string) {
    return text.replace(/\r?\n/g, '<br />');
  }

  public static updateQueryStringParameter(uri, key, value) {
    var re = new RegExp('([?&])' + key + '=.*?(&|$)', 'i');
    var separator = uri.indexOf('?') !== -1 ? '&' : '?';
    if (uri.match(re)) {
      return uri.replace(re, '$1' + key + '=' + value + '$2');
    } else {
      return uri + separator + key + '=' + value;
    }
  }

  public static showFieldErrors(
    returnData,
    toastrService: ToastrService,
    translateService: TranslateService
  ) {
    const requiredFieldNames = returnData?.requiredFields?.join(', ');
    if (requiredFieldNames)
      toastrService.error(
        translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', requiredFieldNames)
      );

    const invalidFieldNames = returnData?.invalidFields?.join(', ');
    if (invalidFieldNames)
      toastrService.error(
        translateService
          .instant('popup-editor-error_invalid')
          .replace('{fields}', invalidFieldNames)
      );
  }

  public static isHideByParentCondition(item: any, data: any): boolean {
    const parentCode = item.parentCode;
    const condition = item.parentCondition;
    if (!parentCode || !condition) return false;

    let conditionValues = [];
    if (Basic.checkValidJSONString(condition))
      conditionValues = JSON.parse(condition);
    if (!conditionValues.length) return true;

    const parentItem = data?.[parentCode];
    const parentValue = parentItem?.value;
    const fullValue = parentItem?.dropdownData?.find(
      (item) => item.id === parentValue
    );
    const isHide = !conditionValues?.some(
      (conditionValue) =>
        fullValue?.code === conditionValue || parentValue === conditionValue
    );
    return isHide;
  }
}
