import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class NationalityService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    //auth
    token: string;
    userId: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
        this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    }

    getAllNationalitys() {
        const url = this.catApiUrl.concat(Constant.NATINALITY_LIST);
        return this.http.get(url);
    }

    searchNationalitys(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.NATINALITY_SEARCH)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    create(data: any) {
        let url = this.catApiUrl.concat(Constant.NATINALITY_CREATE);
        return this.http.post(url, data).toPromise()
    }

    update(data: any, id: string) {
        let url = this.catApiUrl.concat(Constant.NATINALITY_UPDATE).replace('{id}', id);
        return this.http.put(url, data).toPromise()
    }
}