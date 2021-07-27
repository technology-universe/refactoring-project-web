import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import {from, Observable} from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class LgspService {
    lgspApiUrl = environment.LGSP_API_URL;
    tokenDVC = environment.TOKEN_DVC;
    lgspToken: any
    
    constructor(private http: HttpClient, public translate: TranslateService) { 
    }

    loginLgspDVC() : Observable<any>{
        const url = this.tokenDVC
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'dstcode': 'VN:GOV:000.00.00.G22:vpcpdvcprovider',
        });
        const body = {
            username: 'dailv',
            password: 'dailv'
        }
        return this.http.post(url, body, {headers: headers})
    }

    getListFromLgspDVC(session: string, service: string){
        const url = this.lgspApiUrl
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin':'*',
            'dstcode': 'VN:GOV:000.00.00.G22:vpcpdvcprovider',
        });
        const body = {
            'session': session,
            'service': service,
        }
        return this.http.post(url, body, {headers: headers})
    }
}
