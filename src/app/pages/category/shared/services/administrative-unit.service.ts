import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { LoginModel, UserDataModel, ResetPassModel } from '@shared/models/auth.model';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class AdministrativeUnitService {
    systemApiUrl = environment.MAIN_API_URL_LOCAL;

    constructor(private http: HttpClient, public translate: TranslateService) { }

    getProvince() {
        const url = this.systemApiUrl.concat(environment.PROVINCE)
        const bearer = "Bearer "
        const headers = new HttpHeaders({
            'Authorization': bearer.concat(CacheAll.getCache("token"))
        });

        return this.http.get(url, {headers: headers})
    }

    getDistrictWithProviceCode(code: string){
        const url = this.systemApiUrl.concat(environment.DISTRICT_OF).concat(code)
        
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + CacheAll.getCache("token")
        });

        return this.http.get(url, {headers: headers})
    }

    getWardWithDistrictCode(code: string){
        const url = this.systemApiUrl.concat(environment.WARD_OF).concat(code)
        
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + CacheAll.getCache("token")
        });

        return this.http.get(url, {headers: headers})
    }
}
