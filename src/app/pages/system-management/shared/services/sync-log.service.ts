import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { appendQueryParamsToUrl } from '@app/core/utils/token.util';

@Injectable({
    providedIn: 'root'
})
export class SyncLogService {
    apiUrl = environment.MAIN_API_URL
    constructor(private http: HttpClient) { }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.SYNC_LOG_GET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url)
    }

    getById(id: string) {
        const url = this.apiUrl.concat(Constant.SYNC_LOG_GET_BY_ID).replace('{id}', id)
        return this.http.get(url)
    }

    getListPaging(pageIndex: number, pageSize: number, sortBy: string, sortOrder: string,  searchKey: string, queryParams?: any) {
        const url = this.apiUrl.concat(Constant.SYNC_LOG_LIST_PAGING)
            .replace("{pageIndex}", "" + pageIndex)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sortOrder}", sortOrder)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey);
        const finalURL = appendQueryParamsToUrl(url, queryParams);
        return this.http.get(finalURL);
    }

    delete(id: string) {
        const url = this.apiUrl.concat(Constant.SYNC_LOG_DELETE).replace('{id}', id)
        return this.http.delete(url);
    }

    create(data: any) {
        const url = this.apiUrl.concat(Constant.SYNC_LOG_CREATE);
        return this.http.post(url, data);
    }

    update(data: any) {
        const url = this.apiUrl.concat(Constant.SYNC_LOG_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }
}
