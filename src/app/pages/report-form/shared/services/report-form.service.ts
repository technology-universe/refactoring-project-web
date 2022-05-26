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
  //#region List ProcStep EForm
  getListProcStepEForm() {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PROC_STEP_EFORM);
    return this.http.get(url);
  }

  getListPagingProcStepEForm(page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_PROC_STEP_EFORM)
      .replace("{page}", "" + page)
      .replace("{pageSize}", "" + pageSize)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey);

    return this.http.get(url);
  }

  createReportForm(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CREATE_REPORT_FORM);
    return this.http.post(url, data);
  }

  updateReportForm(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.UPDATE_REPORT_FORM);
    return this.http.post(url, data);
  }

  getReportForm(reportTemplateCode: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.GET_REPORT_FORM).replace("{reportTemplateCode}", reportTemplateCode);
    return this.http.get(url);
  }

  createProcStepEForm(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP_EFORM).replace("/{id}", "");
    return this.http.post(url, data);
  }

  readProcStepEForm(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP_EFORM).replace("{id}", id);
    return this.http.get(url);
  }

  updateProcStepEForm(id: string, data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP_EFORM).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteProcStepEForm(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP_EFORM).replace("{id}", id);
    return this.http.delete(url);
  }
  //#endregion

  //#region List ProcStep EForm Detail
  getListProcStepEFormDetailByProcStepEForm(ProcStepEFormId: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PROC_STEP_EFORM_DETAIL).replace("{procStepEFormId}", ProcStepEFormId);
    return this.http.get(url);
  }

  getListPagingProcStepEFormDetail(page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_PROC_STEP_EFORM_DETAIL)
      .replace("{page}", "" + page)
      .replace("{pageSize}", "" + pageSize)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey);

    return this.http.get(url);
  }

  createProcStepEFormDetail(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP_EFORM_DETAIL).replace("/{id}", "");
    return this.http.post(url, data);
  }

  readProcStepEFormDetail(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP_EFORM_DETAIL).replace("{id}", id);
    return this.http.get(url);
  }

  updateProcStepEFormDetail(id: string, data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP_EFORM_DETAIL).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteProcStepEFormDetail(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP_EFORM_DETAIL).replace("{id}", id);
    return this.http.delete(url);
  }

  getEFormDataType() {
    let data = [
      {
        name: 'global_datatype_string',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-pencil',
        dataTypeCode: 'STRING',
        componentUiCode: 'InputText',
      }, {
        name: 'global_datatype_textarea',
        code: 'string',
        componentUi: 'TextArea',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-format-align-left',
        dataTypeCode: 'STRING',
        componentUiCode: 'TextArea',
      }, {
        name: 'global_datatype_int',
        code: 'int',
        componentUi: 'InputText',
        validateRegex: RegexType.NUM_INT,
        draggable: true,
        classIcon: 'mdi mdi-numeric',
        dataTypeCode: 'INT',
        componentUiCode: 'InputText',
      }, {
        name: 'global_datatype_decimal',
        code: 'double',
        componentUi: 'InputText',
        validateRegex: RegexType.NUM_DEC,
        draggable: true,
        classIcon: 'mdi mdi-numeric-9-plus-box-multiple-outline',
        dataTypeCode: 'DOUBLE',
        componentUiCode: 'InputText',
      }, {
        name: 'global_datatype_code',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.CODE,
        draggable: true,
        classIcon: 'mdi mdi-code-array',
        dataTypeCode: 'STRING',
        componentUiCode: 'InputText',
      }, {
        name: 'global_datatype_mail',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.MAIL,
        draggable: true,
        classIcon: 'mdi mdi-at',
        dataTypeCode: 'STRING',
        componentUiCode: 'InputText',
      }, {
        name: 'global_datatype_phone',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.PHONE,
        draggable: true,
        classIcon: 'mdi mdi-phone',
        dataTypeCode: 'STRING',
        componentUiCode: 'InputText',
      }, {
        name: 'global_datatype_date',
        code: 'Date',
        componentUi: 'Calendar(Date)',
        validateRegex: RegexType.DATE,
        draggable: true,
        classIcon: 'mdi mdi-calendar-multiple',
        dataTypeCode: 'DATE',
        componentUiCode: 'Calendar(Date)',
      }, {
        name: 'global_datatype_time',
        code: 'DateTime',
        componentUi: 'Calendar(Time)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-calendar-clock',
        dataTypeCode: 'DATETIME',
        componentUiCode: 'Calendar(Time)',
      }, {
        name: 'global_datatype_single-combobox',
        code: 'single-combobox',
        componentUi: 'Combobox(SingleChoice)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-equal',
        dataTypeCode: 'STRING',
        componentUiCode: 'Combobox(SingleChoice)',
      }, {
        name: 'global_datatype_multi-combobox',
        code: 'multi-combobox',
        componentUi: 'Combobox(MultiChoice)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-format-list-bulleted',
        dataTypeCode: 'STRING',
        componentUiCode: 'Combobox(MultiChoice)',
      }
    ] as ReportFormDataTypeModel[];

    return data;
  }

  getEFormRequiment() {
    let data = [{
      name: "Bắt buộc",
      code: "1"
    }, {
      name: "Không bắt buộc",
      code: "0"
    }]
    return data;
  }
  //#endregion

  //#region Doc EForm Data
  getListDocEFormData() {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_DOC_EFORM_DATA);
    return this.http.get(url);
  }

  getListPagingDocEFormData(page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_DOC_EFORM_DATA)
      .replace("{page}", "" + page)
      .replace("{pageSize}", "" + pageSize)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey);

    return this.http.get(url);
  }

  createDocEFormData(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_DOC_EFORM_DATA).replace("/{id}", "");
    return this.http.post(url, data);
  }

  readDocEFormData(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_DOC_EFORM_DATA).replace("{id}", id);
    return this.http.get(url);
  }

  updateDocEFormData(id: string, data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_DOC_EFORM_DATA).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteDocEFormData(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_DOC_EFORM_DATA).replace("{id}", id);
    return this.http.delete(url);
  }
  //#endregion
}
