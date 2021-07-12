import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class LgspService {
    lgspApiUrl = environment.LGSP_API_URL;
    lgspToken: any
    
    constructor(private http: HttpClient, public translate: TranslateService) { 
    }

    loginLgsp(){
        const url = 'https://api.binhduong.gov.vn:8687/token?grant_type=client_credentials'
        const headers = new HttpHeaders({
            'Authorization': 'Basic ' + btoa("hiNYM0LxClqfzROdjhB8eB5RZ18a:umigtkYxjok19t6DYdASazVB4fUa")
        });
        return this.http.post(url, null, {headers: headers})
    }

    getListFromLgsp(obj: string, token: string){
        const url = this.lgspApiUrl.concat(obj)
        const headers = new HttpHeaders({
            'Authorization': 'Bearer ' + token
        });
        const body = {
            'key': 'MOTCUA',
            'secretkey': 'AxKENhdZRI/GkWzxmxlOAmGrZdysLUlgyh9p7Y8x5',
            'DonViID': '5'
        }
        return this.http.post(url, body, {headers: headers})
    }
}
