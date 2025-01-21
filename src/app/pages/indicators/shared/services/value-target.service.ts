import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

import { ValueTargetModel } from '../models/value-target.model';

@Injectable({
    providedIn: 'root'
})
export class ValueTargetService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
    }

    getList() {

    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_DETAIL).replace('{id}', id);
        return this.http.get(url, { headers: headers });
    }
    
    search(sortBy: string, sortOrder: string, searchKey: string, planId: string, targetId: string, planTargetId: string, timeId: string) {
        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_SEARCH).replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
                                                        .replace("{searchKey}", searchKey)
                                                        .replace("{planId}", planId)
                                                        .replace("{targetId}", targetId)
                                                        .replace("{planTargetId}", planTargetId)
                                                        .replace("{timeId}", timeId)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
    
        return this.http.get(url, {headers: headers})
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_CREATE);
        return this.http.post(url, data, { headers: headers });
    }

    update(data: ValueTargetModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data, { headers: headers });
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_DELETE).replace('{id}', id)
        return this.http.delete(url, { headers: headers })
    }

    deleteRange(planId: string, timeId: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_DELETERANGE).replace('{planId}', planId).replace('{timeId}', timeId)
        return this.http.delete(url, { headers: headers })
    }

    getTargetList(planId: string, timeId: string, sortBy: string = "", sortOrder: string = "") {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_GETTARGETLIST)
        .replace('{planId}', planId)
        .replace('{timeId}', timeId)
        .replace('{sortBy}', sortBy)
        .replace('{sortOrder}', sortOrder);
        return this.http.get(url, { headers: headers });
    }

    getTargetListFromTo(planId: string, fromTimeId: string, toTimeId: string, sortBy: string = "", sortOrder: string = "") {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_GETTARGETLIST_FROMTO)
        .replace('{planId}', planId)                                               
        .replace('{fromTimeId}', fromTimeId)
        .replace('{toTimeId}', toTimeId)
        .replace('{sortBy}', sortBy)
        .replace('{sortOrder}', sortOrder);
        return this.http.get(url, { headers: headers });
    }
    
    exportReport(planId: string, timeId: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_EXPORTREPORT).replace('{planId}', planId).replace('{timeId}', timeId);
        return this.http.get(url, { headers: headers, responseType: 'blob' });
    }

    exportReportFromTo(planId: string, fromTimeId: string, toTimeId: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_EXPORTREPORT_FROMTO).replace('{planId}', planId).replace('{fromTimeId}', fromTimeId).replace('{toTimeId}', toTimeId);
        return this.http.get(url, { headers: headers, responseType: 'blob' });
    }

    downloadTemplate(planId: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_DOWNLOAD_TEMPLATE).replace('{planId}', planId);
        return this.http.get(url, { headers: headers, responseType: 'blob' });
    }

    importReport(planId: string, timeId: string, formData: FormData) {
        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_IMPORT_EXCEL).replace('{planId}', planId).replace('{timeId}', timeId);
        return this.http.post(url, formData);
    }

    exportReportFull(planId: string, timeId: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_EXPORTREPORTFULL).replace('{planId}', planId).replace('{timeId}', timeId);
        return this.http.get(url, { headers: headers, responseType: 'blob' });
    }

    exportReportFullFromTo(planId: string, fromTimeId: string, toTimeId: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_EXPORTREPORTFULL_FROMTO).replace('{planId}', planId).replace('{fromTimeId}', fromTimeId).replace('{toTimeId}', toTimeId);
        return this.http.get(url, { headers: headers, responseType: 'blob' });
    }

    getTimeList(planId: string, sortBy: string = "", sortOrder: string = "") {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_VALUETARGET_GETTIMELIST)
        .replace('{planId}', planId)
        .replace('{sortBy}', sortBy)
        .replace('{sortOrder}', sortOrder);
        return this.http.get(url, { headers: headers });
    }
}
