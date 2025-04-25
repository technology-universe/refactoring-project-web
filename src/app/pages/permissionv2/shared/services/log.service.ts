import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';

@Injectable({
  providedIn: 'root'
})
export class LogService {
  systemApiUrl = environment.SYSTEM_API_URL;
  
  constructor( private http: HttpClient) { }

  //#region Log System

  getListPagingSystemLogs(page: number, sort: string, sortBy:string, searchKey: string, fromDate: string, toDate: string, objClassCode: string, objClassSubCode: string){
    let url = this.systemApiUrl.concat(Constant.SM_LOG_LIST_PAGING)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    //sort time
    if (fromDate) url = url.concat("&fromDate=" + fromDate);
    if (toDate) url = url.concat("&toDate=" + toDate);
    //sort obj class
    if (objClassCode) url = url.concat("&objClassCode=" + objClassCode);
    if (objClassCode && objClassSubCode) url = url.concat("&objClassSubCode=" + objClassSubCode);

    return this.http.get(url);
  }

  getSystemLogDetail(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_LOG_RD).replace("{id}", "" + id);
    return this.http.get(url);
  }

  getListPagingAccessLogs(page: number, sort: string, sortBy:string, searchKey: string, fromDate: string, toDate: string, action: string, result: string){
    let url = this.systemApiUrl.concat(Constant.SM_ACCESS_LOG_LIST_PAGING)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    //sort time
    if (fromDate) url = url.concat("&fromDate=" + fromDate);
    if (toDate) url = url.concat("&toDate=" + toDate);
    //sort action & result
    if (action) url = url.concat("&actionCode=" + action);
    if (result) url = url.concat("&resultCode=" + result);

    return this.http.get(url);
  }

  //#endregion

  //#region Log User Requirement

  getListPagingLogUserRequirements(page: number, sort: string, sortBy:string, searchKey: string, fromDate: string, toDate: string){
    let url = this.systemApiUrl.concat(Constant.SM_LOG_USER_REQUIREMENT_LIST_PAGING)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
                                
    if (fromDate) url = url.concat("&fromDate=" + fromDate);
    if (toDate) url = url.concat("&toDate=" + toDate);

    return this.http.get(url);
  }

  getLogUserRequirementDetail(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_LOG_USER_REQUIREMENT_RD).replace("{id}", "" + id);
    return this.http.get(url);
  }

  fishLogUserRequirementTask(id: string){
    const url = this.systemApiUrl.concat(Constant.SM_LOG_USER_REQUIREMENT_RD).replace("{id}", "" + id);
    return this.http.get(url);
  }

  //#endregion
}
