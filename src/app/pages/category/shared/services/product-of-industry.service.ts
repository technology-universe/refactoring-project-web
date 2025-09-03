import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { ProductOfIndustryModel } from '../models/product-of-industry.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class ProductOfIndustryService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string
    userId: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
        this.userId = CacheAll.getCookie(CacheConst.USER_ID)
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTOFINDUSTRY_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getDetail(id: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTOFINDUSTRY_GET_BY_ID).replace('{id}', id);
        return this.http.get(url);
    }

    getByParentId(parentId: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTOFINDUSTRY_GET_BY_PARENTID).replace('{id}', parentId);
        return this.http.get(url);
    }

    create(data: any) {
        const url = this.catApiUrl.concat(Constant.PRODUCTOFINDUSTRY_CREATE);
        return this.http.post(url, data);
    }

    update(data: ProductOfIndustryModel) {
        const url = this.catApiUrl.concat(Constant.PRODUCTOFINDUSTRY_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }

    delete(id: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTOFINDUSTRY_DELETE).replace('{id}', id)
        return this.http.delete(url)
    }

    getListHide(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTOFINDUSTRY_GET_HIDE)
            .replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getListShow(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTOFINDUSTRY_GET_SHOW)
            .replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getChildren(parentId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTOFINDUSTRY_GET_CHILDREN)
            .replace("{parentId}", parentId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }
}
