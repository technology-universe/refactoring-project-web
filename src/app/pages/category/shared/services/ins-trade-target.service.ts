import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { InsTradeTargetModel } from '../models/ins-trade-target.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class InsTradeTargetService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string
    userId: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
        this.userId = CacheAll.getCookie(CacheConst.USER_ID)
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getDetail(id: string) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_GET_BY_ID).replace('{id}', id);
        return this.http.get(url);
    }

    getByParentCode(parentCode: string) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_GET_BY_PARENTCODE)
            .replace('{id}', parentCode);
        return this.http.get(url);
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_SEARCH)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    create(data: any) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_CREATE);
        return this.http.post(url, data);
    }

    update(data: InsTradeTargetModel) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_UPDATE)
            .replace('{id}', data.id);
        return this.http.put(url, data);
    }

    delete(id: string) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_DELETE)
            .replace('{id}', id)
        return this.http.delete(url)
    }

    getListHide(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_GET_HIDE)
            .replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getListShow(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_GET_SHOW)
            .replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getChildren(parentId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.INSTRADETARGET_GET_CHILDREN)
            .replace("{parentId}", parentId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }
}
