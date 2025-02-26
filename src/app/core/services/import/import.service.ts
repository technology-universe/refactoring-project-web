import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class ImportService {
  constructor(private _http: HttpClient) {}


  importExcelModuleSystem(
    objClassCode: string,
    formData: FormData,
    moduleUrl: string
  ) {
    const url = moduleUrl.concat(objClassCode).concat('/importExcel');
    return this._http.post(url, formData);
  }
}
