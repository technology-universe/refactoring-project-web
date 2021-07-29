import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class LgspService {

    //systemApiUrl = environment.MAIN_API_URL;
    systemApiUrl = 'http://localhost:9978/doit-api-main/v1/'
    //auth
    token: string;
    userId: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
        this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    }

    getLGSP_DVCQG(service: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.systemApiUrl.concat(Constant.CONNECT_LGSP_DVCQG).replace('{service}', service)
        return this.http.get(url, { headers: headers });
    }
}
