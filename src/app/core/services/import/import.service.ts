import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class ImportService {
  private readonly _SYSTEM_API_URL = environment.SYSTEM_API_URL;

  constructor(private _http: HttpClient) {}

  importExcelModuleSystem(objClassCode: string, formData: FormData) {
    const url = this._SYSTEM_API_URL
      .concat(objClassCode)
      .concat('/importExcel');
    return this._http.post(url, formData);
  }
}
