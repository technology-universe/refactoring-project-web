import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import {from, Observable} from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class LgspService {
    
    constructor(private http: HttpClient, public translate: TranslateService) { 
    }

    loginLgspDVC() : Observable<any>{
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Access-Control-Expose-Headers': '*',
            'dstcode': 'VN:GOV:000.00.00.G22:vpcpdvcprovider',
        });
        const body = {
            username: 'dailv',
            password: 'dailv'
        }
        return this.http.post('/login', body, {headers: headers})
    }

    getListFromLgspDVC(session: string, service: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Access-Control-Expose-Headers': '*',
            'dstcode': 'VN:GOV:000.00.00.G22:vpcpdvcprovider',
        });
        const body = {
            'session': session,
            'service': service,
        }
        return this.http.post('/call', body, {headers: headers})
    }
}
