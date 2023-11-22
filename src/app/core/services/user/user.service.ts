import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly _SYSTEM_API_URL = environment.SYSTEM_API_URL;

  constructor(private _http: HttpClient) {}

  notify(notifyType: string) {
    const url = this._SYSTEM_API_URL
      .concat(Constant.USER_NOTIFY)
      .replace('{notifyType}', notifyType);
    return this._http.post(url, null);
  }

  deleteMe() {
    const url = this._SYSTEM_API_URL
      .concat(Constant.USER_DELETE_ME);
    return this._http.delete(url);
  }
}
