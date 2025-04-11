import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  constructor(private _http: HttpClient) {}
  systemApiUrl = environment.SYSTEM_API_URL;

  exportExcel(objClassCode, moduleUrl: string, searchKey, code = '') {
    let url = moduleUrl.concat(objClassCode).concat('/exportExcel?searchKey={searchKey}&code={code}')
                                            .replace('{code}', code)
                                            .replace('{searchKey}', searchKey);
    return this._http.get(url, { responseType: 'blob' });
  }
  downloadFile(objClassCode: string) {
    const fileName = `ExcelExtended_${objClassCode}`;
    const url = `${this.systemApiUrl}File/DownloadNew/ExtendFile/${fileName}.xlsx`;
    return this._http.get(url, { responseType: 'blob' });
  }
}
