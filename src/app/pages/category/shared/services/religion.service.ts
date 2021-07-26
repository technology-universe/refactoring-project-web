import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { LoginModel, UserDataModel, ResetPassModel } from '@shared/models/auth.model';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';

@Injectable({
    providedIn: 'root'
})
export class ReligionService {
    //systemApiUrl = environment.MAIN_API_URL;
    systemApiUrl = "http://localhost:9978/doit-api-main/v1/"

    token: string

    constructor(private http: HttpClient, public translate: TranslateService) {
        this.token = CacheAll.getCache("token")
    }

    getReligion(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.systemApiUrl.concat(Constant.RC_GET_LIST).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, { headers: headers })
    }

    getById(id: string) {
        const url = this.systemApiUrl.concat(Constant.RC_GET_BY_ID).replace('{id}', id)

        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, { headers: headers })
    }

    create(data: any) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        let url = this.systemApiUrl.concat(Constant.RC_CREATE);
        return this.http.post(url, data, { headers: headers }).toPromise()
    }

    update(data: any, id: string) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        let url = this.systemApiUrl.concat(Constant.RC_UPDATE).replace('{id}', id);
        return this.http.put(url, data, { headers: headers }).toPromise()
    }
}
