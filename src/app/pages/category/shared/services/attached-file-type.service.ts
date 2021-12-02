import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';


@Injectable({
    providedIn: 'root'
})
export class AttachedFileTypeService {
    mainApiUrl = environment.MAIN_API_URL;
    token: string

    constructor(private http: HttpClient, public translate: TranslateService) {
        this.token = CacheAll.getCache("token")
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.mainApiUrl.concat(Constant.ATTACHED_FILE_GET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, { headers: headers })
    }

    getById(id: string) {
        const url = this.mainApiUrl.concat(Constant.ATTACHED_FILE_GET_BY_ID).replace('{id}', id)

        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        return this.http.get(url, { headers: headers })
    }

    getListPaging(page: number, sort: string, sortBy: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.ATTACHED_FILE_LIST_PAGING)
            .replace("{page}", "" + page)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey);
        return this.http.get(url, { headers: headers });
    }

    create(data: any) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        let url = this.mainApiUrl.concat(Constant.ATTACHED_FILE_CRUD).replace('/{id}', "");
        return this.http.post(url, data, { headers: headers })
    }

    update(data: any, id: string) {
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        let url = this.mainApiUrl.concat(Constant.ATTACHED_FILE_CRUD).replace('{id}', id);
        return this.http.put(url, data, { headers: headers })
    }
}
