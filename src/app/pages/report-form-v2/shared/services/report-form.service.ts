import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { BusiProcConstant } from '@core/constant/api-main/BusiProcConstant';
import { ConstantReportV2 } from '@app/core/constant/api-report/Constant';

@Injectable({
  providedIn: 'root',
})
export class ReportFormService {
  private mainApiUrl = environment.MAIN_API_URL;

  constructor(private _httpClient: HttpClient) {}

  getReportFormSubmission(
    reportTemplateCode: string,
    reportAssignmentId: string
  ) {
    const url = this.mainApiUrl
      .concat(BusiProcConstant.CRUD_REPORT_FORM_SUBMISSION)
      .concat('?reportTemplateCode=' + reportTemplateCode)
      .concat('&reportAssignmentId=' + reportAssignmentId);
    return this._httpClient.get(url);
  }

  getReportAttachFile(reportTemplateCode: string, businessCode: string) {
    const url = this.mainApiUrl
      .concat(BusiProcConstant.ESR_REPORT_ATTACH_FILE)
      .replace('{reportTemplateCode}', reportTemplateCode)
      .replace('{businessCode}', businessCode);
    return this._httpClient.get(url);
  }

  getReportAssignment(reportTemplateCode: string, businessCode: string) {
    const url = this.mainApiUrl
      .concat(ConstantReportV2.ESR_GET_REPORT_ASSIGNMENT_BY_ENTERPRISE)
      .replace('{reportTemplateCode}', reportTemplateCode)
      .replace('{businessCode}', businessCode);
    return this._httpClient.get(url);
  }

  updateReportAssignment(id: string, data) {
    const url = this.mainApiUrl
      .concat(ConstantReportV2.ESR_CRUD_REPORT_ASSIGNMENT)
      .replace('{id}', id);
    return this._httpClient.put(url, data);
  }

  deleteReportAttachFile(id: string) {
    const url = this.mainApiUrl
      .concat(BusiProcConstant.ESR_CRUD_REPORT_ATTACH_FILE)
      .replace('{id}', id);
    return this._httpClient.delete(url);
  }

  reportAttachFile(data) {
    const url = this.mainApiUrl.concat(
      BusiProcConstant.ESR_UPLOAD_REPORT_ATTACH_FILE
    );
    return this._httpClient.post(url, data);
  }

  createReportFormSubmission(data) {
    const url = this.mainApiUrl.concat(
      BusiProcConstant.CRUD_REPORT_FORM_SUBMISSION
    );
    return this._httpClient.post(url, data);
  }
}
