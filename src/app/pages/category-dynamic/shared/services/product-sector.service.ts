import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ProductSectorModel } from '../models/product-sector.model';

@Injectable({
    providedIn: 'root'
})
export class ProductSectorService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string
    userId: string
    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
        this.userId = CacheAll.getCookie(CacheConst.USER_ID)
    }

    getDetail(id: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTSECTOR_GET_BY_ID).replace('{id}', id);
        return this.http.get(url);
    }

    getByParentCode(parentCode: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTSECTOR_GET_BY_PARENTCODE).replace('{id}', parentCode);
        return this.http.get(url);
    }

    get_list(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTSECTOR_SEARCH)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    create(data: any) {
        const url = this.catApiUrl.concat(Constant.PRODUCTSECTOR_CREATE);
        return this.http.post(url, data);
    }

    update(data: ProductSectorModel) {
        const url = this.catApiUrl.concat(Constant.PRODUCTSECTOR_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }

    delete(id: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTSECTOR_DELETE).replace('{id}', id)
        return this.http.delete(url)
    }

    getListHide(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTSECTOR_GET_HIDE)
            .replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getListShow(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTSECTOR_GET_SHOW)
            .replace("{userId}", userId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getChildren(parentId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.PRODUCTSECTOR_GET_CHILDREN)
            .replace("{parentId}", parentId)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }
}
