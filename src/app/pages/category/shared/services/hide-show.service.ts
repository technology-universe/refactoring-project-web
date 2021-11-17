import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { FreshFoodModel } from '../models/fresh-food.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class HideCategoryService {
    mainApiUrl = environment.MAIN_API_URL;
    token: string
    userId: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
        this.userId = CacheAll.getCookie(CacheConst.USER_ID)
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.HIDE_CATEGORY_LIST).replace("{sortBy}", sortBy)
                                                    .replace("{sortOrder}", sortOrder)
                                                    .replace("{searchKey}", searchKey)
        return this.http.get(url, { headers: headers });
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
          const url = this.mainApiUrl.concat(Constant.HIDE_CATEGORY_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: FreshFoodModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.mainApiUrl.concat(Constant.HIDE_CATEGORY_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(userId: string, objClass: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });

        const url = this.mainApiUrl.concat(Constant.HIDE_CATEGORY_DELETE).replace('{id}', userId).replace('{objClass}', objClass)
        return this.http.delete(url, {headers: headers})
    }
}
