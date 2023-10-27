import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class CareerService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string

    constructor(private http: HttpClient, public translate: TranslateService) {
        this.token = CacheAll.getCache("token")
    }

    getCareer(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.CAREER_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url)
    }

    getById(id: string) {
        const url = this.catApiUrl.concat(Constant.CAREER_GET_BY_ID).replace('{id}', id)
        return this.http.get(url)
    }

    create(data: any) {
        let url = this.catApiUrl.concat(Constant.CAREER_CREATE);
        return this.http.post(url, data)
    }

    update(data: any, id: string) {
        let url = this.catApiUrl.concat(Constant.CAREER_UPDATE).replace('{id}', id);
        return this.http.put(url, data)
    }

    delete(id: string) {
        let url = this.catApiUrl.concat(Constant.CAREER_DELETE).replace('{id}', id);
        return this.http.delete(url)
    }
}
