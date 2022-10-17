import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class SupportIndustryService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    //auth
    token: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.SUPPORT_INDUSTRY_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    create(data: any) {
        const url = this.catApiUrl.concat(Constant.SUPPORT_INDUSTRY_CRUD).replace("/{id}", "");
        return this.http.post(url, data);
    }

    update(data: any) {
        const url = this.catApiUrl.concat(Constant.SUPPORT_INDUSTRY_CRUD).replace("{id}", data.id);
        return this.http.put(url, data);
    }

    read(id: string) {
        const url = this.catApiUrl.concat(Constant.SUPPORT_INDUSTRY_CRUD).replace("{id}", id);
        return this.http.get(url);
    }

    delete(id: string) {
        const url = this.catApiUrl.concat(Constant.SUPPORT_INDUSTRY_CRUD).replace("{id}", id);
        return this.http.delete(url);
    }

    getChildren(parentId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.SUPPORT_INDUSTRY_GET_CHILDREN)
            .replace("{parentId}", parentId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }
}