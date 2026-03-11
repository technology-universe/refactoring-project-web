import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { ConstantReport } from '@core/constant/api-report/Constant';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  mainApiUrl = environment.MAIN_API_URL;

  constructor(private _httpClient: HttpClient) {}

  getAggregationFile(
    sortBy: string = 'code',
    sortOrder: string = 'asc',
    searchKey: string = '',
    reportTemplateCode: string,
    docType: string,
    businessCodes: string
  ) {
    var url = this.mainApiUrl
      .concat(ConstantReport.ESR_LIST_AGGRE_REPORT_DOWNLOAD)
      .replace('{sortBy}', sortBy)
      .replace('{sort}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{reportTemplateCode}', reportTemplateCode)
      .replace('{docType}', docType)
      .replace('{businessCodes}', businessCodes);
    url = url.replace(/&+/g, '&');
    return this._httpClient.get(url, { responseType: 'blob' });
  }
}
