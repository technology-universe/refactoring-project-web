import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CommerFieldModel } from '../models/commer-field.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class CommerFieldService {
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string
    userId: string
    objClass:string = 'CommercialField'
    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
        this.userId = CacheAll.getCookie(CacheConst.USER_ID)
    }

    getDetail(id: string) {
        const url = this.catApiUrl.concat(Constant.COMMERCIALFIELD_DETAIL).replace('{id}', id);
        return this.http.get(url);
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.COMMERCIALFIELD_SEARCH).replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url)
    }

    create(data: any) {
        const url = this.catApiUrl.concat(Constant.COMMERCIALFIELD_CREATE);
        return this.http.post(url, data);
    }

    update(data: any) {
        const url = this.catApiUrl.concat(Constant.COMMERCIALFIELD_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }
    updateStatus(data:any){
        const url = this.catApiUrl.concat(Constant.COMMERCIALFIELD_UPDATE_LIST);
        return this.http.put(url, data);
    }

    delete(id: string) {
        const url = this.catApiUrl.concat(Constant.COMMERCIALFIELD_DELETE).replace('{id}', id)
        return this.http.delete(url)
    }
    
    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.COMMERCIALFIELD_SEARCH)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }
    getListHide(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.COMMERCIALFIELD_GET_HIDE)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    getListShow(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.catApiUrl.concat(Constant.COMMERCIALFIELD_GET_SHOW)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }
    
}
