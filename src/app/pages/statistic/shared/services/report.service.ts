import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { BehaviorSubject } from 'rxjs';
import { dataTable } from '../sharemodles/models';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-system/Constant';


@Injectable()
export class ReportService {
    private dataTable = new BehaviorSubject<any>('');
    dataTableOb = this.dataTable.asObservable();
    token: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token");
    }


    shreData(data) {
        this.dataTable.next(data);

    }
    systemApiUrl = environment.SYSTEM_API_URL;

    


    //////////////////////////////////////
    getListStatistic(searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.systemApiUrl.concat(Constant.STATISTIC_GET_LIST).replace("{searchKey}", searchKey);
        return this.http.get(url, { headers: headers });
    }

    getListPagingStaticList(page: number, sort: string, sortBy: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.systemApiUrl.concat(Constant.SM_MAIL_LIST_PAGING)
            .replace("{page}", "" + page)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey);
        return this.http.get(url, { headers: headers });
    }

}