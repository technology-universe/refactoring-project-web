import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

import { ReportModel } from '../models/report.model';

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    // Dữ liệu mẫu
    reports : ReportModel[] = [];

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
    }

    getList() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_REPORT_LIST)
        return this.http.get(url, { headers: headers });
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_REPORT_DETAIL).replace('{id}', id);
        return this.http.get(url, { headers: headers });
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        
    }

    create(data: any) {

    }

    update(data: ReportModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_REPORT_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data, { headers: headers });
    }

    delete(id: string) {

    }
}
