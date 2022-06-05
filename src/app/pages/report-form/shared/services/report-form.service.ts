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

  createReportFormData(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CREATE_REPORT_FORM_DATA);
    return this.http.post(url, data);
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
        name: 'global_datatype_time',
        code: 'time',
        componentUi: 'Calendar(Time)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-calendar-clock',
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

  reportAttachFile(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.ESR_REPORT_ATTACH_FILE)
      .replace("/{reportTemplateCode}", "");
    return this.http.post(url, data);
  }

  getReportAttachFile(reportTemplateCode: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.ESR_REPORT_ATTACH_FILE)
      .replace("{reportTemplateCode}", reportTemplateCode);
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
}
