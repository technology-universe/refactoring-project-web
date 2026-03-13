import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { ConstantReportV2 } from '@app/core/constant/api-report/Constant';

@Injectable({
  providedIn: 'root',
})
export class ReportPublicationService {
  private mainApiUrl = environment.MAIN_API_URL;

  constructor(private _httpClient: HttpClient) {}

  getReportAssignment(reportTemplateCode: string) {
    const url = this.mainApiUrl
      .concat(ConstantReportV2.ESR_GET_REPORT_ASSIGNMENT)
      .replace('{reportTemplateCode}', reportTemplateCode);

    return this._httpClient.get(url);
  }

  importEnterpriseEmailExcel(name: string, file: any) {
    const url = this.mainApiUrl.concat(
      ConstantReportV2.ESR_IMPORT_EXCEL_REPORT_ASSIGNMENT
    );
    const formData = new FormData();
    formData.append('Name', name);
    formData.append('File', file);

    return this._httpClient.post(url, formData);
  }

  updateEnterpriseReportAssignment(id: string, data: any) {
    const url = this.mainApiUrl
      .concat(ConstantReportV2.ESR_CRUD_REPORT_ASSIGNMENT)
      .replace('{id}', id);

    return this._httpClient.put(url, data);
  }

  createMultiEnterprisePublic(data) {
    const url = this.mainApiUrl.concat(
      ConstantReportV2.ESR_CREAD_MULTI_REPORT_ASSIGNMENT
    );
    return this._httpClient.post(url, data);
  }
}
