import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LogService {
  constructor(private _http: HttpClient) {}

  getListActionLog() {
    const url = 'https://67bbcf19ed4861e07b383e67.mockapi.io/audit';
    return this._http.get(url);
  }
}
