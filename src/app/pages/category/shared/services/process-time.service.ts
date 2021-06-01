import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { LoginModel, UserDataModel, ResetPassModel } from '@shared/models/auth.model';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class ProcessTimeService {
    // apiUrl = environment.MAIN_API_URL_LOCAL;
    apiUrl = environment.MAIN_API_URL
    token: string

    constructor(private http: HttpClient, public translate: TranslateService) { 
        this.token = CacheAll.getCache("token")
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.PROCESS_TIME_GET_LIST).replace("{searchKey}", searchKey)
                                                                .replace("{sortBy}", sortBy)
                                                                .replace("{sortOrder}", sortOrder)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, {headers: headers})
    }

    getById(id: string){
        const url = this.apiUrl.concat(Constant.PROCESS_TIME_GET_BY_ID).replace('{id}', id)
        
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, {headers: headers})
    }

    getListPaging(page: number, sort: string, sortBy:string, searchKey: string){
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.apiUrl.concat(Constant.PROCESS_TIME_LIST_PAGING)
                                    .replace("{page}", "" + page)
                                    .replace("{sort}", sort)
                                    .replace("{sortBy}", sortBy)
                                    .replace("{searchKey}", searchKey);
        return this.http.get(url, {headers: headers});
      }

}
