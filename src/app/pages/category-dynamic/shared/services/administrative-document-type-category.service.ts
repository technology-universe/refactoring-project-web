import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class AdministrativeDocumentTypeService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;

    //auth
    token: string;
    userId: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
        this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    }

    getAllAdministrativeDocumentTypes() {
        const url = this.catApiUrl.concat(Constant.ADMSTRDOCTYPE_LIST);
        return this.http.get(url);
    }

    searchAdministrativeDocumentTypes(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.ADMSTRDOCTYPE_SEARCH).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    create(data: any) {
        const url = this.catApiUrl.concat(Constant.ADMSTRDOCTYPE_CRUD).replace("/{id}", "");
        return this.http.post(url, data);
    }

    update(data: any, id: string) {
        const url = this.catApiUrl.concat(Constant.ADMSTRDOCTYPE_CRUD).replace("{id}", id);
        return this.http.put(url, data);
    }
}