import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { BusiProcConstant } from '@core/constant/api-main/BusiProcConstant';

@Injectable({
  providedIn: 'root'
})
export class EFormService {
  mainApiUrl = environment.MAIN_API_URL;

  constructor(private http: HttpClient) { }
  //#region List ProcStep EForm
  getListProcStepEForm() {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PROC_STEP_EFORM);
    return this.http.get(url);
  }

  getListPagingProcStepEForm(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_PROC_STEP_EFORM)
                                .replace("{page}", "" + page)
                                .replace("{pageSize}", "" + pageSize)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);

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
   getListProcStepEFormDetail() {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PROC_STEP_EFORM_DETAIL);
    return this.http.get(url);
  }

  getListPagingProcStepEFormDetail(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string) {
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
  //#endregion

  //#region Doc EForm Data
  getListDocEFormData() {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_DOC_EFORM_DATA);
    return this.http.get(url);
  }

  getListPagingDocEFormData(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string) {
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
