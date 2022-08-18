import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class ChemistryService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string

    constructor(private http: HttpClient, public translate: TranslateService) {
        this.token = CacheAll.getCache("token")
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.mainApiUrl.concat(Constant.CHEMISTRY_LIST)
            .replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url)
    }

    getById(id: string) {
        const url = this.catApiUrl.concat(Constant.CHEMISTRY_CRUD).replace('{id}', id)
        return this.http.get(url)
    }

    getByCAS(cas: string) {
        const url = this.mainApiUrl.concat(Constant.CHEMISTRY_GET_BY_CAS).replace('{cas}', cas);
        return this.http.get(url);
    }

    getListPaging(page: number, pageSize: number, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.mainApiUrl.concat(Constant.CHEMISTRY_LIST_PAGING)
            .replace("{pageIndex}", '' + page)
            .replace("{pageSize}", ''+ pageSize)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);
        return this.http.get(url);
    }

    create(data: any) {
        let url = this.catApiUrl.concat(Constant.CHEMISTRY_CRUD).replace('/{id}', "");
        return this.http.post(url, data)
    }

    update(data: any) {
        let url = this.catApiUrl.concat(Constant.CHEMISTRY_CRUD).replace('{id}', data.id);
        return this.http.put(url, data)
    }

    delete(id: string) {
        let url = this.catApiUrl.concat(Constant.CHEMISTRY_CRUD).replace('{id}', id);
        return this.http.delete(url)
    }

    objType_list_by_objClass(objClass: string) {
        const url = this.catApiUrl.concat(Constant.OBJ_TYPE_OBJ_CLASS).replace("{objClass}", objClass);
        return this.http.get(url);
    }
}
