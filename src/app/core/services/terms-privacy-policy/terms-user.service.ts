import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root',
})
export class TermsUserService {
  private readonly _SYSTEM_API_URL = environment.SYSTEM_API_URL;

  constructor(private _http: HttpClient) {}

  update(userId: string, data: any) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.TERMS_USER_CRUD)
      .replace('{id}', userId);
    return this._http.put(url, data);
  }

  checkExist(userId: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.TERMS_USER_EXIST)
      .replace('{id}', userId);
    return this._http.get(url);
  }
}
