import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { ConstantReportV2 } from '@app/core/constant/api-report/Constant';
import { Constant } from '@app/core/constant/api-main/Constant';
import { Constant as ConstantFile } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root',
})
export class ReportManagementService {
  private systemApiUrl = environment.SYSTEM_API_URL;
  private mainApiUrl = environment.MAIN_API_URL;
  private itdApiUrl = environment.ITD_API_URL;
  private catApiUrl = environment.CAT_API_URL;

  constructor(private _httpClient: HttpClient) {}

  listPagingESRReportTemplate(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    urlExtend: string = ''
  ) {
    const url = this.mainApiUrl
      .concat(ConstantReportV2.ESR_LIST_PAGING_REPORT_TEMPLATE)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(urlExtend);
    return this._httpClient.get(url);
  }

  createReportTemplate(data) {
    const url = this.mainApiUrl.concat(
      `${ConstantReportV2.ESR_CREATE_REPORT_TEMPLATE}`
    );
    return this._httpClient.post(url, data);
  }

  editReportTemplate(id, data) {
    const url = this.mainApiUrl
      .concat(`${ConstantReportV2.ESR_CRUD_REPORT_TEMPLATE}`)
      .replace('{id}', id);
    return this._httpClient.put(url, data);
  }

  getReportTemplateById(id) {
    const url = this.mainApiUrl
      .concat(`${ConstantReportV2.ESR_CRUD_REPORT_TEMPLATE}`)
      .replace('{id}', id);
    return this._httpClient.get(url);
  }

  deleteReportTemplateById(id) {
    const url = this.mainApiUrl
      .concat(`${ConstantReportV2.ESR_CRUD_REPORT_TEMPLATE}`)
      .replace('{id}', id);
    return this._httpClient.delete(url);
  }

  stopReportTemplateById(id, data) {
    return this.editReportTemplate(id, data);
  }

  getEnterpriseByBussinessCode(businessCode) {
    const url = this.itdApiUrl
      .concat(`${ConstantReportV2.ESR_CRUD_BESE_ENT_BUSINESSOCDE}`)
      .replace('{code}', businessCode);
    return this._httpClient.get(url);
  }

  getESRReportAssignment(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string
  ) {
    const url = this.mainApiUrl
      .concat(`${ConstantReportV2.ESR_CRUD_ESRReportAssignment}`)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey);
    return this._httpClient.get(url);
  }

  getReportTemplate(id) {
    return this.getReportTemplateById(id);
  }

  getTypeByObjClass(type: string) {
    const url = this.catApiUrl
      .concat(Constant.OBJ_TYPE_GET_LIST_BY_CLASS)
      .replace('{sortBy}', 'name')
      .replace('{sortOrder}', '')
      .replace('{objClass}', type);
    return this._httpClient.get(url);
  }

  uploadFile(files: any, fileTypeCode: string) {
    const formData = new FormData();
    for (let file of files) {
      formData.append('Files', file);
    }
    formData.append('FileType', fileTypeCode);

    const url = this.systemApiUrl.concat(ConstantFile.UPLOAD_NEW);
    return this._httpClient.post(url, formData);
  }
}
