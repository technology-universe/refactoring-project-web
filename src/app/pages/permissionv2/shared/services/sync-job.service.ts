import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
    providedIn: 'root'
})
export class SyncJobService {
    apiUrl = environment.MAIN_API_URL
    apiSystem = environment.SYSTEM_API_URL

    sampleJob = {
        id: '',
        name: '',
        description: '',
        objClass: '',
        syncURL: '',
        // apiMain: ''
    }
    constructor(private http: HttpClient, public translate: TranslateService) { }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.SYNC_JOB_GET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url)
    }

    getById(id: string) {
        const url = this.apiUrl.concat(Constant.SYNC_JOB_GET_BY_ID).replace('{id}', id)
        return this.http.get(url)
    }

    getListPaging(page: number, sort: string, sortBy: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.SYNC_JOB_LIST_PAGING)
            .replace("{page}", "" + page)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey);
        return this.http.get(url);
    }

    delete(id: string) {
        const url = this.apiUrl.concat(Constant.SYNC_JOB_DELETE).replace('{id}', id)
        return this.http.delete(url);
    }

    create(data: any) {
        const url = this.apiUrl.concat(Constant.SYNC_JOB_CREATE);
        return this.http.post(url, data);
    }

    update(data: any) {
        const url = this.apiUrl.concat(Constant.SYNC_JOB_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }

    getObjClass(){
        const url = this.apiSystem.concat(Constant.OBJ_CLASS_GET_LIST) 
        return this.http.get(url)
    }

}
