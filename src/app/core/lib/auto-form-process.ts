import { DatePipe } from '@angular/common';
import { inject } from '@angular/core';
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

export class AutoFormProcess {
  public static FormatToShowing(
    data: any,
    isCreateForm: boolean,
    objFields: LayerFieldsModel[],
    notShowingFields: string[],
    notShowingTextView: boolean = false
  ) {
    let returnData = {};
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
        let maxDateTimeField;
        let minDateTimeField;
        let preventInput;
        let defaultValue;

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
          maxDateTimeField = json?.maxDateTimeField;
          minDateTimeField = json?.minDateTimeField;
          preventInput = json?.preventInput;
          defaultValue = json?.defaultValue;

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

        if (
          field.dataType === 'string' ||
          field.dataType === 'code' ||
          field.dataType === 'mail' ||
          field.dataType === 'phone'
        )
          returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm
              ? null
              : data?.[Basic.lowercaseFirstLetter(field.code)],
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
            parentCode: field.parentCode ? field.parentCode : '',
            parentCondition: field.parentCondition ? field.parentCondition : '',
            preventEdit:
              typeof field.preventEdit == 'number' ? field.preventEdit : 0,
            regex: field.validateRegex
              ? field.validateRegex
              : field.code.toUpperCase(),
            maxSize: typeof field.maxSize == 'number' ? field.maxSize : null,
            minSize: typeof field.minSize == 'number' ? field.minSize : null,
            maxValue: field.maxValue ? field.maxValue : '',
            minValue: field.minValue ? field.minValue : '',
            parentCmbUI: getParentCmbUI,
            parentMeasureCmbUI: getParentMeasureCmbUI,
            fieldSize: field.fieldSize,
          } as AutoFormDataModel;

        if (field.componentUI == 'Combobox(SingleChoice)') {
          let value;
          if (isCreateForm) value = null;
          else
            value = data?.[Basic.lowercaseFirstLetter(field.code)]
              ? data?.[Basic.lowercaseFirstLetter(field.code)]?.[
                  valueField ? valueField : 'code'
                ]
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
          } as AutoFormDataModel;
        }

        if (field.componentUI == 'Combobox(MultiChoice)') {
          let value;
          if (isCreateForm) {
            value = null;
          } else {
            let currentValue = data?.[Basic.lowercaseFirstLetter(field.code)]
              ? data?.[Basic.lowercaseFirstLetter(field.code)]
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
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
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
          field.dataType === 'Shape<double[]>' ||
          field.dataType === 'decimal' ||
          field.dataType === 'double' ||
          field.dataType === 'int' ||
          field.dataType === 'float'
        )
          returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm
              ? null
              : data?.[Basic.lowercaseFirstLetter(field.code)],
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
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
          } as AutoFormDataModel;

        if (field.dataType === 'Date' || field.dataType === 'date') {
          const value =
            defaultValue === undefined
              ? null
              : defaultValue === true
              ? datePipe.transform(new Date(), 'yyyy-MM-dd')
              : datePipe.transform(new Date(defaultValue), 'yyyy-MM-dd');

          returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm
              ? value
              : data?.[Basic.lowercaseFirstLetter(field.code)],
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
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
          const value =
            defaultValue === undefined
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
              : Basic.DateTimeToDateTimeLocal(
                  data?.[Basic.lowercaseFirstLetter(field.code)]
                ),
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            extraComponentUi: componentUI ? componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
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
      if (notShowingFields.includes(field.toLowerCase())) return false;
      else return true;
    }
  }

  public static ProcessingDataToObject(data) {
    let obj = {};
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any;
      if (_value.componentUi == 'Combobox(SingleChoice)') {
        if (_value.value) {
          if (key.toLowerCase() == 'nationality') {
            obj[key] = {
              code: _value.value,
              code2: _value.value,
            };
          } else {
            obj[key] = {
              [_value?.valueField ? _value?.valueField : 'code']: _value.value,
            };
          }
        } else {
          obj[key] = null;
        }
      } else if (
        _value.type == 'ArrayObjType' &&
        _value.componentUi == 'Combobox(MultiChoice)'
      ) {
        if (_value.value) {
          let stringArr = _value.value as string[];
          let arr = [];
          for (let i of stringArr) {
            arr.push({
              code: i,
            });
          }
          obj[key] = arr;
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
          let arr = [];
          for (let i of stringArr) {
            arr.push({
              code: i,
            });
          }
          obj[key] = arr;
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
    let invalidFields = [];
    for (const value of Object.values(data)) {
      let _value = value;
      if (
        (_value.required == 1 || _value.required == 3) &&
        ((typeof _value.value != 'number' && !_value.value) ||
          (typeof _value.value == 'number' && _value.value == null))
      ) {
        isValidData = false;
        invalidFields.push(_value.name);
      }
    }
    let returnData = {
      isValid: isValidData,
      invalidFields: invalidFields,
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
}
