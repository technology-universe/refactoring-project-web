import { Injectable } from '@angular/core';
import { GenderModel } from '../models/gender.model';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class GenderService {
    //systemApiUrl = environment.MAIN_API_URL;
    systemApiUrl = "http://localhost:9978/doit-api-main/v1/"

    token: string;
    userId: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
        this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    }

    getAllGenders() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.systemApiUrl.concat(Constant.GENDER_LIST);
        return this.http.get(url, { headers: headers });
    }

    searchGenders(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.systemApiUrl.concat(Constant.GENDER_SEARCH).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, { headers: headers })
    }

    create(data: any) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        let url = this.systemApiUrl.concat(Constant.GENDER_CREATE);
        return this.http.post(url, data, { headers: headers }).toPromise()
    }

    update(data: any, id: string) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        let url = this.systemApiUrl.concat(Constant.GENDER_UPDATE).replace('{id}', id);
        return this.http.put(url, data, { headers: headers }).toPromise()
    }

}