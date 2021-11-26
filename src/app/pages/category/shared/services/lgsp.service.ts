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

    mainApiUrl = environment.MAIN_API_URL;
    lgspApiMC_get = environment.API_DVCMC
    apiNGSP = environment.API_NGSP;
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

        const url = this.mainApiUrl.concat(Constant.CONNECT_LGSP_DVCQG).replace('{service}', service)
        return this.http.get(url, { headers: headers });
    }

    loginDVC_MC(){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.CONNECT_LGSP_DVCMC)
        return this.http.get(url, { headers: headers });
    }

    getListFromDVC_MC(obj: string, lgspToken: string, body: any){
        const url = this.lgspApiMC_get.concat(obj)
        const headers = new HttpHeaders({
            'Authorization': 'Bearer ' + lgspToken
        });
        
        return this.http.post(url, body, {headers: headers})
    }

    getListFromNGSP(apiName: string){
        let urlNgsp = environment.API_NGSP.concat(apiName)
        const url = this.mainApiUrl.concat(Constant.CONNECT_LGSP_NGSP).replace("{url}", urlNgsp)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        
        return this.http.get(url, {headers: headers})
    }
}
