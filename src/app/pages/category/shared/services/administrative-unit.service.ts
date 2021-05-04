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
export class AdministrativeUnitService {
    systemApiUrl = environment.MAIN_API_URL_LOCAL;
    token: string

    constructor(private http: HttpClient, public translate: TranslateService) { 
        this.token = CacheAll.getCache("token")
    }

    getProvince(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.systemApiUrl.concat(Constant.PROVINCE).concat(Constant.SEARCH_KEY).replace("{sortBy}", sortBy)
                                                    .replace("{sortOrder}", sortOrder)
                                                    .replace("{searchKey}", searchKey)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, {headers: headers})
    }

    getDistrictWithProviceCode(code: string, sortBy: string, sortOrder: string, searchKey: string){
        const url = this.systemApiUrl.concat(Constant.DISTRICT_OF).replace('{code}', code).concat(Constant.SEARCH_KEY).replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
                                                        .replace("{searchKey}", searchKey)
        
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, {headers: headers})
    }

    getWardWithDistrictCode(code: string, sortBy: string, sortOrder: string, searchKey: string){
        const url = this.systemApiUrl.concat(Constant.WARD_OF).replace('{code}', code).concat(Constant.SEARCH_KEY).replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
                                                        .replace("{searchKey}", searchKey)
        
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        return this.http.get(url, {headers: headers})
    }
}
