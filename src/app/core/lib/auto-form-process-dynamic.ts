import { ObjFieldDynModel } from '@app/shared/models/main.model';
import { Basic } from '@core/lib/basic';
import {
  AutoFormDataModel,
  ParentCmbUIModel,
  ParentMeasureCmbUIModel,
} from '@reused/shared/models/popup.model';
import { DataRequirementResultModel } from '@shared/models/layerlist.model';

export class AutoFormProcessDynamic {
  public static FormatToShowing(
    data: any,
    isCreateForm: boolean,
    objFields: ObjFieldDynModel[],
    notShowingFields: string[],
    notShowingTextView: boolean = false
  ) {
    let returnData = {};
    for (let field of objFields) {
      const fieldCode = field?.code;
      if (!fieldCode) continue;

      if (notShowingTextView) {
        if (field.componentUI === 'TextView') {
          notShowingFields.push(fieldCode.toLowerCase());
        }
      }
      if (checkShowingField(fieldCode, notShowingFields)) {
        let getParentCmbUI: ParentCmbUIModel = {
          code: '',
          queryParam: '',
        };

        let getParentMeasureCmbUI: ParentMeasureCmbUIModel = {
          isMeasureUnit: false,
          parentComponentUI: '',
        };

        if (Basic.checkValidJSONString(field.extra)) {
          const json = JSON.parse(field.extra);
          const parentCmbUI = json?.parentCmbUI;
          const isMeasureUnit = json?.isMeasureUnit;
          const parentComponentUI = json?.parentComponentUI;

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
          field.dataType === 'uuid' ||
          field.dataType === 'string' ||
          field.dataType === 'code' ||
          field.dataType === 'mail' ||
          field.dataType === 'phone' ||
          field.dataType === 'file'
        )
          returnData[fieldCode] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm ? null : data?.[fieldCode],
            apiUrl: field.apiURL ? field.apiURL : '',
            componentUi: field.componentUI ? field.componentUI : '',
            required: typeof field.required == 'number' ? field.required : 0,
            parentCode: field.parentCode ? field.parentCode : '',
            parentCondition: field.parentCondition ? field.parentCondition : '',
            preventEdit:
              typeof field.preventEdit == 'number' ? field.preventEdit : 0,
            regex: field.validateRegex
              ? field.validateRegex
              : field.dataType === 'uuid'
              ? 'UUID'
              : fieldCode.toUpperCase(),
            maxSize: typeof field.maxSize == 'number' ? field.maxSize : null,
            minSize: typeof field.minSize == 'number' ? field.minSize : null,
            maxValue: field.maxValue ? field.maxValue : '',
            minValue: field.minValue ? field.minValue : '',
            parentCmbUI: getParentCmbUI,
            parentMeasureCmbUI: getParentMeasureCmbUI,
          } as AutoFormDataModel;

        if (field.componentUI == 'Combobox(SingleChoice)') {
          let value;
          if (isCreateForm) value = null;
          else value = data?.[fieldCode] ? data?.[fieldCode].code : null;

          returnData[fieldCode] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: value,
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
          } as AutoFormDataModel;
        }

        if (field.componentUI == 'Combobox(MultiChoice)') {
          let value;
          if (isCreateForm) {
            value = null;
          } else {
            let currentValue = data?.[fieldCode] ? data?.[fieldCode] : null;
            if (currentValue) {
              value = [];
              for (let item of currentValue) {
                value.push(item.code);
              }
            } else {
              value = null;
            }
          }

          returnData[fieldCode] = {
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
          } as AutoFormDataModel;
        }

        if (
          field.dataType === 'Shape<double[]>' ||
          field.dataType === 'Shape<double[][][]>' ||
          field.dataType === 'GeoPoint' ||
          field.dataType === 'GeoPolygon'
        ) {
          const value = isCreateForm ? null : data?.[fieldCode];
          const geoValue = {
            coordinates:
              // Ex: POINT(570628.824312689 1239160.8581573) => [570628.824312689, 1239160.8581573]
              field.dataType === 'GeoPoint'
                ? value
                    ?.replace('POINT(', '')
                    ?.replace(')', '')
                    ?.split(' ')
                    .map(Number)
                : // Ex: POLYGON((570628.824312689 1239160.8581573, 570628.824312689 1239160.8581573)) => [570628.824312689 1239160.8581573, 570628.824312689 1239160.8581573]
                field.dataType === 'GeoPolygon'
                ? value
                    ?.replace('POLYGON((', '')
                    ?.replace('))', '')
                    ?.replace(', ', ',')
                    ?.split(',')
                    ?.map((coordinate) => coordinate?.split(' ')?.map(Number))
                : field.dataType === 'Shape<double[]>' &&
                  value?.includes('POINT(')
                ? value
                    ?.replace('POINT(', '')
                    ?.replace(')', '')
                    ?.split(' ')
                    .map(Number)
                : field.dataType === 'Shape<double[][][]>' &&
                  value?.includes('POLYGON((')
                ? value
                    ?.replace('POINT(', '')
                    ?.replace(')', '')
                    ?.split(' ')
                    .map(Number)
                : value,
          };

          if (
            field.dataType === 'GeoPolygon' &&
            geoValue?.coordinates?.length > 1
          ) {
            geoValue.coordinates = [geoValue.coordinates];
          }

          returnData[fieldCode] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: geoValue,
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
          } as AutoFormDataModel;
        }

        if (
          field.dataType === 'decimal' ||
          field.dataType === 'double' ||
          field.dataType === 'int' ||
          field.dataType === 'float'
        )
          returnData[fieldCode] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm ? null : data?.[fieldCode],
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
          } as AutoFormDataModel;

        if (field.dataType === 'Date' || field.dataType === 'date')
          returnData[fieldCode] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm ? null : data?.[fieldCode],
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
          } as AutoFormDataModel;

        if (
          field.dataType === 'DateTime' ||
          field.dataType === 'time' ||
          field.dataType === 'Time'
        )
          returnData[fieldCode] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: isCreateForm
              ? null
              : Basic.DateTimeToDateTimeLocal(data?.[fieldCode]),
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
          } as AutoFormDataModel;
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
              code: _value.value,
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

  public static ProcessingDataToObjectDynamic(data) {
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
              code: _value.value,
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
      } else if (
        (_value.type == 'GeoPoint' || _value.type == 'Shape<double[]>') &&
        _value.componentUi == 'GeoPoint'
      ) {
        const coordinate = _value?.value?.coordinates;
        if (coordinate?.length !== 2) {
          obj[key] = null;
          continue;
        }
        const coordinateStr = coordinate?.join(' ');
        const geoPointValue = `POINT(${coordinateStr})`;
        obj[key] = geoPointValue;
      } else if (
        (_value.type == 'GeoPolygon' || _value.type == 'Shape<double[][][]>') &&
        _value.componentUi == 'GeoPolygon'
      ) {
        const listCoordinate = _value?.value?.coordinates;
        if (!listCoordinate?.length) {
          obj[key] = null;
          continue;
        }

        if (listCoordinate.length === 1) {
          const listFormattedCoordinate = listCoordinate?.[0]?.map(
            (coordinate) => coordinate?.join(' ')
          );
          const listFormattedCoordinateStr =
            listFormattedCoordinate?.join(', ');
          const geoPolygonValue = `POLYGON((${listFormattedCoordinateStr}))`;
          obj[key] = geoPolygonValue;
          continue;
        } else {
          const listFormattedCoordinateStr = listCoordinate?.join(' ');
          const geoPolygonValue = `POLYGON((${listFormattedCoordinateStr}))`;
          obj[key] = geoPolygonValue;
          continue;
        }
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
      if (focusInput.includes(value['type'].toLowerCase())) {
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
