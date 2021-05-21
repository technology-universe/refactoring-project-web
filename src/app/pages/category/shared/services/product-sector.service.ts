import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { ProductSectorModel } from '../models/product-sector';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class ProductSectorService {
    apiUrl = environment.MAIN_API_URL_LOCAL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
    }

    get_list() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.PRODUCTSECTOR_LIST)
        return this.http.get(url, { headers: headers });
    }

    create(data: any) {

    }

    getDetail(id: string) {

    }
    

    update(data: ProductSectorModel) {

    }

    delete(id: string) {

    }
}
