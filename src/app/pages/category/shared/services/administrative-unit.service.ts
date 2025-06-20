import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class AdministrativeUnitService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string

    constructor(private http: HttpClient, public translate: TranslateService) {
        this.token = CacheAll.getCache("token")
    }

    getProvince(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PROVINCE).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    getDistrictWithProviceCode(code: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.DISTRICT_OF).replace('{code}', code).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    getWardWithDistrictCode(code: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.WARD_OF).replace('{code}', code).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    getWardByProvinceId(provinceId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.WARD_BY_PROVINCE_ID).replace('{provinceId}', provinceId).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    createProvince(data: any) {
        let url = this.catApiUrl.concat(Constant.PROVINCE_CREATE);
        return this.http.post(url, data).toPromise()
    }

    updateProvince(data: any, id: string) {
        let url = this.catApiUrl.concat(Constant.PROVINCE_UPDATE).replace('{id}', id);
        return this.http.put(url, data).toPromise()
    }

    createDistrict(data: any) {
        let url = this.catApiUrl.concat(Constant.DISTRICT_CREATE);
        return this.http.post(url, data).toPromise()
    }

    updateDistrict(data: any, id: string) {
        let url = this.catApiUrl.concat(Constant.DISTRICT_UPDATE).replace('{id}', id);
        return this.http.put(url, data).toPromise()
    }

    getAllDistrict() {
        const url = this.catApiUrl.concat(Constant.DISTRICT_GET)
        return this.http.get(url)
    }

    createWard(data: any) {
        let url = this.catApiUrl.concat(Constant.WARD_CREATE);
        return this.http.post(url, data).toPromise()
    }

    updateWard(data: any, id: string) {
        let url = this.catApiUrl.concat(Constant.WARD_UPDATE).replace('{id}', id);
        return this.http.put(url, data).toPromise()
    }

    getAllWard() {
        const url = this.catApiUrl.concat(Constant.WARD_GET)
        return this.http.get(url)
    }
    deleteProvince(id:string){
        let url = this.catApiUrl.concat(Constant.PROVINCE_UPDATE).replace('{id}', id);
        return this.http.delete(url);
    }
    deleteDistrict(id:string){
        let url = this.catApiUrl.concat(Constant.DISTRICT_UPDATE).replace('{id}', id);
        return this.http.delete(url);
    }
    deleteWard(id:string){
        let url = this.catApiUrl.concat(Constant.WARD_UPDATE).replace('{id}', id);
        return this.http.delete(url);
    }
}
