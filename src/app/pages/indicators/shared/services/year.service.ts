import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

import { YearModel } from '../models/year.model';

@Injectable({
    providedIn: 'root'
})
export class YearService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
    }

    getList() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_YEAR_LIST)
        return this.http.get(url, { headers: headers });
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_YEAR_DETAIL).replace('{id}', id);
        return this.http.get(url, { headers: headers });
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.INDICATOR_YEAR_SEARCH).replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
                                                        .replace("{searchKey}", searchKey)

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

        const url = this.apiUrl.concat(Constant.INDICATOR_YEAR_CREATE);
        return this.http.post(url, data, { headers: headers });
    }

    update(data: YearModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_YEAR_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data, { headers: headers });
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_YEAR_DELETE).replace('{id}', id)
        return this.http.delete(url, { headers: headers })
    }
}
