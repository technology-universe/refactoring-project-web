import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { ProdEqptITModel } from '../models/pro-eqpt-it.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class ProdEqptITService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;

    token: string
    userId: string
    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
        this.userId = CacheAll.getCookie(CacheConst.USER_ID)
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.catApiUrl.concat(Constant.PRODEQPTIT_DETAIL).replace('{id}', id);
        return this.http.get(url);
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODEQPTIT_SEARCH)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    create(data: any) {
        const url = this.catApiUrl.concat(Constant.PRODEQPTIT_CREATE);
        return this.http.post(url, data);
    }

    update(data: ProdEqptITModel) {
        const url = this.catApiUrl.concat(Constant.PRODEQPTIT_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }

    delete(id: string) {
        const url = this.catApiUrl.concat(Constant.PRODEQPTIT_DELETE).replace('{id}', id)
        return this.http.delete(url)
    }

    getListHide(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODEQPTIT_GET_HIDE)
            .replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getListShow(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODEQPTIT_GET_SHOW)
            .replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }
}
