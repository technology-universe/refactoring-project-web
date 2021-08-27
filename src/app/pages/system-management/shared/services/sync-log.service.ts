import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class SyncLogService {
    apiUrl = environment.MAIN_API_URL
    token: string

    constructor(private http: HttpClient, public translate: TranslateService) {
        this.token = CacheAll.getCache("token")
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.SYNC_LOG_GET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, { headers: headers })
    }

    getById(id: string) {
        const url = this.apiUrl.concat(Constant.SYNC_LOG_GET_BY_ID).replace('{id}', id)

        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, { headers: headers })
    }

    getListPaging(pageIndex: number, pageSize: number, sortBy: string, sortOrder: string,  searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.SYNC_LOG_LIST_PAGING)
            .replace("{pageIndex}", "" + pageIndex)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sortOrder}", sortOrder)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey);
        return this.http.get(url, { headers: headers });
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.SYNC_LOG_DELETE).replace('{id}', id)
        return this.http.delete(url, { headers: headers });
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.SYNC_LOG_CREATE);
        return this.http.post(url, data, { headers: headers });
    }

    update(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.SYNC_LOG_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data, { headers: headers });
    }
}
