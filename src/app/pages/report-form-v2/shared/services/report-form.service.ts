import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { BusiProcConstant } from '@core/constant/api-main/BusiProcConstant';
import { RegexType } from '@shared/enums/auto-form-regex.enum';
import { ReportFormDataTypeModel } from '../models/report-form.model';

@Injectable({
  providedIn: 'root'
})
export class ReportFormService {
  mainApiUrl = environment.MAIN_API_URL;
  systemApiUrl = environment.SYSTEM_API_URL;

  constructor(private http: HttpClient) { }

  createReportForm(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CREATE_REPORT_FORM);
    return this.http.post(url, data);
  }

  updateReportForm(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.UPDATE_REPORT_FORM);
    return this.http.post(url, data);
  }

  createReportFormData(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CREATE_REPORT_FORM_DATA);
    return this.http.post(url, data);
  }

  createReportFormSubmission(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_REPORT_FORM_SUBMISSION);
    return this.http.post(url, data);
  }

  getReportFormSubmission(reportTemplateCode: string, reportAssignmentId: string) {
    const url = this.mainApiUrl
    .concat(BusiProcConstant.CRUD_REPORT_FORM_SUBMISSION)
    .concat('?reportTemplateCode=' + reportTemplateCode)
    .concat('&reportAssignmentId=' + reportAssignmentId);
    return this.http.get(url);
  }

  getReportForm(reportTemplateCode: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.GET_REPORT_FORM).replace("{reportTemplateCode}", reportTemplateCode);
    return this.http.get(url);
  }

  getReportFormData(reportTemplateCode: string, businessCode: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.GET_REPORT_FORM_DATA)
    .replace("{reportTemplateCode}", reportTemplateCode)
    .replace("{businessCode}", businessCode);
    return this.http.get(url);
  }

  reportAttachFile(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.ESR_UPLOAD_REPORT_ATTACH_FILE);
    return this.http.post(url, data);
  }

  getReportAttachFile(reportTemplateCode: string, businessCode: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.ESR_REPORT_ATTACH_FILE)
      .replace("{reportTemplateCode}", reportTemplateCode)
      .replace("{businessCode}", businessCode);
    return this.http.get(url);
  }

  getReportAssignment(reportTemplateCode: string, businessCode: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.ESR_REPORT_ASSIGNMENT)
      .replace("{reportTemplateCode}", reportTemplateCode)
      .replace("{businessCode}", businessCode);
    return this.http.get(url);
  }

  deleteReportAttachFile(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.ESR_CRUD_REPORT_ATTACH_FILE)
      .replace("{id}", id);
    return this.http.delete(url);
  }

  updateReportAssignment(id: string, data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.ESR_CRUD_REPORT_ASSIGNMENT)
      .replace("{id}", id);
    return this.http.put(url, data);
  }

  getReportAssignmentById(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.ESR_CRUD_REPORT_ASSIGNMENT)
      .replace("{id}", id);
    return this.http.get(url);
  }

  getReportFormDataType() {
    let data = [
      {
        name: 'global_datatype_string',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-pencil',
      }, {
        name: 'global_datatype_textarea',
        code: 'string',
        componentUi: 'TextArea',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-format-align-left',
      }, {
        name: 'global_datatype_int',
        code: 'int',
        componentUi: 'InputText',
        validateRegex: RegexType.NUM_INT,
        draggable: true,
        classIcon: 'mdi mdi-numeric',
      }, {
        name: 'global_datatype_decimal',
        code: 'decimal',
        componentUi: 'InputText',
        validateRegex: RegexType.NUM_DEC,
        draggable: true,
        classIcon: 'mdi mdi-numeric-9-plus-box-multiple-outline',
      }, {
        name: 'global_datatype_code',
        code: 'code',
        componentUi: 'InputText',
        validateRegex: RegexType.CODE,
        draggable: true,
        classIcon: 'mdi mdi-code-array',
      }, {
        name: 'global_datatype_mail',
        code: 'mail',
        componentUi: 'InputText',
        validateRegex: RegexType.MAIL,
        draggable: true,
        classIcon: 'mdi mdi-at',
      }, {
        name: 'global_datatype_phone',
        code: 'phone',
        componentUi: 'InputText',
        validateRegex: RegexType.PHONE,
        draggable: true,
        classIcon: 'mdi mdi-phone',
      }, {
        name: 'global_datatype_date',
        code: 'date',
        componentUi: 'Calendar(Date)',
        validateRegex: RegexType.DATE,
        draggable: true,
        classIcon: 'mdi mdi-calendar-multiple',
      }, {
        name: 'global_datatype_single-combobox',
        code: 'single-combobox',
        componentUi: 'Combobox(SingleChoice)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-equal',
      }, {
        name: 'global_datatype_multi-combobox',
        code: 'multi-combobox',
        componentUi: 'Combobox(MultiChoice)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-format-list-bulleted',
      },
      // {
      //   name: 'global_datatype_file',
      //   code: 'file',
      //   componentUi: 'FileUI',
      //   validateRegex: RegexType.NONE,
      //   draggable: true,
      //   classIcon: 'mdi mdi-file-upload-outline',
      // }
    ] as ReportFormDataTypeModel[];

    return data;
  }
  getReportFormDataTypeV2(){
    return this.getReportFormDataType();
    // var data1 = [{
    //   name: 'global_datatype_point',
    //   code: 'GeoPoint',
    //   componentUi: 'GeoPoint',
    //   validateRegex: RegexType.TEXT,
    //   draggable: true,
    //   classIcon: 'mdi mdi-pencil',
    // },] as ReportFormDataTypeModel[];
    // var data2 = [{
    //   name: 'global_datatype_polygon',
    //   code: 'GeoPolygon',
    //   componentUi: 'GeoPolygon',
    //   validateRegex: RegexType.TEXT,
    //   draggable: true,
    //   classIcon: 'mdi mdi-penci',
    // }] as ReportFormDataTypeModel[];
    // var ls = data1.concat(this.getReportFormDataType().concat(data2));
    // return ls;
  }
  
  getDynamicFormDataType() {
    let data = [
      {
        name: 'global_datatype_string',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-pencil',
      }, {
        name: 'global_datatype_textarea',
        code: 'string',
        componentUi: 'TextArea',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-format-align-left',
      }, {
        name: 'global_datatype_int',
        code: 'int',
        componentUi: 'InputText',
        validateRegex: RegexType.NUM_INT,
        draggable: true,
        classIcon: 'mdi mdi-numeric',
      }, {
        name: 'global_datatype_decimal',
        code: 'decimal',
        componentUi: 'InputText',
        validateRegex: RegexType.NUM_DEC,
        draggable: true,
        classIcon: 'mdi mdi-numeric-9-plus-box-multiple-outline',
      }, {
        name: 'global_datatype_code',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.CODE,
        draggable: true,
        classIcon: 'mdi mdi-code-array',
      }, {
        name: 'global_datatype_mail',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.MAIL,
        draggable: true,
        classIcon: 'mdi mdi-at',
      }, {
        name: 'global_datatype_phone',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.PHONE,
        draggable: true,
        classIcon: 'mdi mdi-phone',
      }, {
        name: 'global_datatype_date',
        code: 'date',
        componentUi: 'Calendar(Date)',
        validateRegex: RegexType.DATE,
        draggable: true,
        classIcon: 'mdi mdi-calendar-multiple',
      }, {
        name: 'global_datatype_single-combobox',
        code: 'single-combobox',
        componentUi: 'Combobox(SingleChoice)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-equal',
      }, {
        name: 'global_datatype_multi-combobox',
        code: 'multi-combobox',
        componentUi: 'Combobox(MultiChoice)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-format-list-bulleted',
      },{
        name: 'global_datatype_point',
        code: 'GeoPoint',
        componentUi: 'GeoPoint',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-pencil',
      },{
        name: 'global_datatype_polygon',
        code: 'GeoPolygon',
        componentUi: 'GeoPolygon',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-penci',
      }
    ] as ReportFormDataTypeModel[];

    return data;
  }
  
  getReportFormRequiment() {
    let data = [{
      name: "Bắt buộc",
      code: "1"
    }, {
      name: "Không bắt buộc",
      code: "0"
    }]
    return data;
  }

  //#region Utilities

  customFieldReportForm(data) {
    const customFields = data.map(element => {
      const newElement = { ...element };
      const extra = JSON.parse(element.extra);
      newElement.componentUI = element.componentUI.code;
      newElement.dataType = element.dataType.name;
      newElement.maxValue = element.maxSize;
      newElement.minValue = element.minSize;
      newElement.fieldSize = extra.fieldSize;
      return newElement;
    });

    return customFields;
  }

  customDataReportForm(data, element) {
    const extra = JSON.parse(element.extra);

    data[element.code].componentUI = data[element.code].componentUi;
    data[element.code].dataType = element.dataType.name;
    data[element.code].idFieldParent = extra.idFieldParent;
    data[element.code].required = element.required;
    data[element.code].maxSize = this.convertToNumber(element.maxValue);
    data[element.code].minSize = this.convertToNumber(element.minValue);
    data[element.code].seqNum = this.convertToNumber(element.seqNum);
    data[element.code].note = extra.note;
    data[element.code].fieldSize = extra.fieldSize;
    data[element.code].dataSourceType = extra.dataSourceType;
    data[element.code].dataSourceApi = extra.dataSourceApi;
    data[element.code].dataSourceCode = extra.dataSourceCode;
    data[element.code].dataSourceCodeL1 = extra.dataSourceCodeL1;
    data[element.code].dataSourceApiL1 = extra.dataSourceApiL1;
    data[element.code].dataSourceCustom = extra.dataSourceCustom;
    data[element.code].apiUrl = extra.dataSourceApi;
    data[element.code].apiURL = extra.dataSourceApi;
  }

  generateGUID() {
    function S4() {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    }
    return (S4() + S4() + "-" + S4() + "-4" + S4().substr(0, 3) + "-" + S4() + "-" + S4() + S4() + S4()).toLowerCase();
  }

  convertToNumber(value) {
    return (typeof value === 'number' && !isNaN(value)) ? value : (typeof value === 'string' && !isNaN(Number(value)) ? Number(value) : undefined);
  }

  convertToDynamicDataSource(dataSourceCustom) {
    const dynamicDataSource = dataSourceCustom.map(element => ({
      code: element.displayValue,
      name: element.displayValue
    }))
    return dynamicDataSource;
  }

  //#endregion
}
