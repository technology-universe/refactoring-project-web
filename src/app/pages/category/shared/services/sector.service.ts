import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class SectorService {
    systemApiUrl = environment.MAIN_API_URL_LOCAL;
    token: string

    constructor(private http: HttpClient, public translate: TranslateService) { 
        this.token = CacheAll.getCache("token")
    }

    getSector(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.systemApiUrl.concat(Constant.AS_GET_LIST).replace("{searchKey}", searchKey)
                                                            .replace("{sortBy}", sortBy)
                                                            .replace("{sortOrder}", sortOrder)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        return this.http.get(url, {headers: headers})
    }

    getById(id: string){
        const url = this.systemApiUrl.concat(Constant.AS_GET_BY_ID).replace('{id}', id)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        return this.http.get(url, {headers: headers})
    }
}
