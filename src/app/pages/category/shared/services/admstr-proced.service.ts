import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class AdmstrProcedService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string

    constructor(private http: HttpClient, public translate: TranslateService) {
        this.token = CacheAll.getCache("token")
    }

    getAdmstrProced(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.AF_GET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url)
    }

    getById(id: string) {
        const url = this.catApiUrl.concat(Constant.AF_GET_BY_ID).replace('{id}', id)
        return this.http.get(url)
    }

    create(data: any) {
        let url = this.catApiUrl.concat(Constant.ADMSTRPROCED_CREATE);
        return this.http.post(url, data).toPromise()
    }

    update(data: any, id: string) {
        let url = this.catApiUrl.concat(Constant.ADMSTRPROCED_UPDATE).replace('{id}', id);
        return this.http.put(url, data).toPromise()
    }

    detail(id: string) {
        let url = this.catApiUrl.concat(Constant.AF_GET_BY_ID).replace('{id}', id);
        return this.http.get(url)
    }

    getAdmstrProcedByAdmstrProcedSector(admstrProcedSectorId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.LIST_ADMSTR_PROCED_BY_ADMSTR_PROCED_SECTOR_ID)
            .replace("{admstrProcedSectorId}", admstrProcedSectorId)
            .replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url)
    }

    getAllAdmstrProced(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.GET_ALL_ADMSTR_PROCED)
            .replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url)
    }
}
