import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { ConstantReport } from '@app/core/constant/api-report/Constant';
import { Constant } from '@app/core/constant/api-main/Constant';
import {Constant as ConstantFile} from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class ReportManagementService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  reportAPI = environment.REPORT_API_URL;
  itdApiUrl = environment.ITD_API_URL;
  catApiUrl = environment.CAT_API_URL;

  constructor(
    private http: HttpClient,
    public translate: TranslateService
  ) { }

  listPagingESRReportTemplate(page: number, pageSize: number, sort: string, sortBy: string, searchKey: string, urlExtend: string = "") {
    const url = this.mainApiUrl.concat(ConstantReport.ESR_LIST_PAGING_REPORT_TEMPLATE)
      .replace("{page}", "" + page)
      .replace("{pageSize}", "" + pageSize)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey).concat(urlExtend);
    return this.http.get(url);
  }

  createReportTemplate(data) {
    const url = this.mainApiUrl.concat(`${ConstantReport.ESR_CREATE_REPORT_TEMPLATE}`);
    return this.http.post(url, data)
  }

  editReportTemplate(id, data) {
    const url = this.mainApiUrl.concat(`${ConstantReport.ESR_CRUD_REPORT_TEMPLATE}`)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  getReportTemplateById(id) {
    const url = this.mainApiUrl.concat(`${ConstantReport.ESR_CRUD_REPORT_TEMPLATE}`)
      .replace('{id}', id);
    return this.http.get(url);
  }

  deleteReportTemplateById(id) {
    const url = this.mainApiUrl.concat(`${ConstantReport.ESR_CRUD_REPORT_TEMPLATE}`)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  stopReportTemplateById(id, data) {
    const url = this.mainApiUrl.concat(`${ConstantReport.ESR_CRUD_REPORT_TEMPLATE}`)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  getEnterpriseByBussinessCode(businessCode) {
    const url = this.itdApiUrl.concat(`${ConstantReport.ESR_CRUD_BESE_ENT_BUSINESSOCDE}`)
      .replace('{code}', businessCode);
    return this.http.get(url);
  }

  getESRReportAssignment(page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {
    const url = this.mainApiUrl.concat(`${ConstantReport.ESR_CRUD_ESRReportAssignment}`)
    .replace("{page}", "" + page)
    .replace("{pageSize}", "" + pageSize)
    .replace("{sort}", sort)
    .replace("{sortBy}", sortBy)
    .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getReportTemplate(id) {
    const url = this.mainApiUrl.concat(`${ConstantReport.ESR_CRUD_REPORT_TEMPLATE}`)
      .replace('{id}', id);
    return this.http.get(url);
  }

  getTypeByObjClass(type: string) {
    const url = this.catApiUrl.concat(Constant.OBJ_TYPE_GET_LIST_BY_CLASS)
      .replace('{sortBy}', 'name')
      .replace('{sortOrder}', '')
      .replace('{objClass}', type)
    return this.http.get(url);
  }

  uploadFile(files: any, fileTypeCode: string){
    const formData = new FormData();
    for (let file of files) {
        formData.append("Files", file);
    }
    formData.append('FileType', fileTypeCode);
    
    const url = this.systemApiUrl.concat(ConstantFile.UPLOAD_NEW);
    return this.http.post(url, formData);
  }
}
