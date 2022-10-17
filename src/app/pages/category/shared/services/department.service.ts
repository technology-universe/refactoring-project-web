import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

import { DepartmentModel } from '../models/department.model';

@Injectable({
    providedIn: 'root'
})
export class DepartmentService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string
    userId: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
        this.userId = CacheAll.getCookie(CacheConst.USER_ID)
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.DEPARTMENT_LIST).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getDetail(id: string) {
        const url = this.catApiUrl.concat(Constant.DEPARTMENT_DETAIL).replace('{id}', id);
        return this.http.get(url);
    }

    getByParentId(parentId: string) {
        const url = this.catApiUrl.concat(Constant.DEPARTMENT_GET_BY_PARENTID).replace('{id}', parentId);
        return this.http.get(url);
    }

    create(data: any) {
        const url = this.catApiUrl.concat(Constant.DEPARTMENT_CREATE);
        return this.http.post(url, data);
    }

    update(data: DepartmentModel) {
        const url = this.catApiUrl.concat(Constant.DEPARTMENT_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }

    delete(id: string) {
        const url = this.catApiUrl.concat(Constant.DEPARTMENT_DELETE).replace('{id}', id)
        return this.http.delete(url)
    }

    getListHide(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.DEPARTMENT_GET_HIDE).replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getListShow(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.DEPARTMENT_GET_SHOW).replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }
}
