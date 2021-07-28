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
    //systemApiUrl = environment.MAIN_API_URL;
    systemApiUrl = 'http://localhost:9978/doit-api-main/v1/'

    token: string

    constructor(private http: HttpClient, public translate: TranslateService) {
        this.token = CacheAll.getCache("token")
    }

    getProvince(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.systemApiUrl.concat(Constant.PROVINCE).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, { headers: headers })
    }

    getDistrictWithProviceCode(code: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.systemApiUrl.concat(Constant.DISTRICT_OF).replace('{code}', code).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)

        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, { headers: headers })
    }

    getWardWithDistrictCode(code: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.systemApiUrl.concat(Constant.WARD_OF).replace('{code}', code).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)

        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        return this.http.get(url, { headers: headers })
    }

    createProvince(data: any) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        let url = this.systemApiUrl.concat(Constant.PROVINCE_CREATE);
        return this.http.post(url, data, { headers: headers }).toPromise()
    }

    updateProvince(data: any, id: string) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        let url = this.systemApiUrl.concat(Constant.PROVINCE_UPDATE).replace('{id}', id);
        return this.http.put(url, data, { headers: headers }).toPromise()
    }

    createDistrict(data: any) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        let url = this.systemApiUrl.concat(Constant.DISTRICT_CREATE);
        return this.http.post(url, data, { headers: headers }).toPromise()
    }

    updateDistrict(data: any, id: string) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        let url = this.systemApiUrl.concat(Constant.DISTRICT_UPDATE).replace('{id}', id);
        return this.http.put(url, data, { headers: headers }).toPromise()
    }

    getAllDistrict() {
        const url = this.systemApiUrl.concat(Constant.DISTRICT_GET)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        return this.http.get(url, { headers: headers })
    }

    createWard(data: any) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        let url = this.systemApiUrl.concat(Constant.WARD_CREATE);
        return this.http.post(url, data, { headers: headers }).toPromise()
    }

    updateWard(data: any, id: string) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        let url = this.systemApiUrl.concat(Constant.WARD_UPDATE).replace('{id}', id);
        return this.http.put(url, data, { headers: headers }).toPromise()
    }

    getAllWard() {
        const url = this.systemApiUrl.concat(Constant.WARD_GET)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        return this.http.get(url, { headers: headers })
    }

}
