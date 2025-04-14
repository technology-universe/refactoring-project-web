import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  constructor(private _http: HttpClient) {}

  exportExcel(objClassCode, moduleUrl: string, searchKey) {
    let url = moduleUrl.concat(objClassCode).concat('/exportExcel?searchKey={searchKey}')
                                            .replace('{searchKey}', searchKey);
    return this._http.get(url, { responseType: 'blob' });
  }
}
