import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root',
})
export class SysParamService {
  private readonly _SYSTEM_API_URL = environment.SYSTEM_API_URL;

  constructor(private _http: HttpClient) {}

  
}
