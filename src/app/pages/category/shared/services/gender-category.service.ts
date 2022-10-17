import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class GenderService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string;
    userId: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
        this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    }

    getAllGenders() {
        const url = this.catApiUrl.concat(Constant.GENDER_LIST);
        return this.http.get(url);
    }

    searchGenders(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.GENDER_SEARCH).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    create(data: any) {
        let url = this.catApiUrl.concat(Constant.GENDER_CREATE);
        return this.http.post(url, data).toPromise()
    }

    update(data: any, id: string) {
        let url = this.catApiUrl.concat(Constant.GENDER_UPDATE).replace('{id}', id);
        return this.http.put(url, data).toPromise()
    }

}