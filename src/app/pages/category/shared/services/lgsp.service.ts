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

    systemApiUrl = environment.MAIN_API_URL;
    lgspApiMC_login = 'https://api.binhduong.gov.vn:8687/token?grant_type=client_credentials'
    lgspApiMC_get = 'https://api.binhduong.gov.vn:8687/DVC-MC/1.0/'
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

    loginDVC_MC(){
        const url = this.lgspApiMC_login
        const headers = new HttpHeaders({
            'Authorization': 'Basic ' + btoa("dRJgiysNHCMueYfDZwNZ4uXSS3Ya:WZCmAzh7Rj4ffOyvUhhMyzW9LkIa")
        })

        return this.http.post(url, null, {headers: headers})
    }

    getListFromDVC_MC(obj: string, lgspToken: string, body: any){
        const url = this.lgspApiMC_get.concat(obj)
        const headers = new HttpHeaders({
            'Authorization': 'Bearer ' + lgspToken
        });
        
        return this.http.post(url, body, {headers: headers})
    }

}
