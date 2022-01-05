import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { SyncTaskModel } from '../models/sync-task.model';

@Injectable({
    providedIn: 'root'
})
export class SyncTaskService {
    apiUrl = environment.MAIN_API_URL
    createFromJobId: string
    sampleTask: SyncTaskModel = {
        id: '',
        name: '',
        description: '',
        syncJobId: '',
        execDate: '',
        execTime: '',
        repeatType: '',
        daysOfWeek: '',
        daysOfMonth: '',
        startedAt: '',
        doneAt: '',
        nextExecAt: '',
        syncStatusId: '',
        statusUpdAt: '',
        createdAt: '',
        syncJob: {
            id: "",
            name: "",
            objClass: "",
            syncURL: '',
            description:'',
            // apiMain: '' 
        },
        syncStatus: {
            id: '',
            name: '',
            code: ''
        },
        periodicMinute: ''
    }

    constructor(private http: HttpClient) { }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.SYNC_TASK_GET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url)
    }

    getById(id: string) {
        const url = this.apiUrl.concat(Constant.SYNC_TASK_GET_BY_ID).replace('{id}', id)
        return this.http.get(url)
    }

    getListPaging(page: number, sort: string, sortBy: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.SYNC_TASK_LIST_PAGING)
            .replace("{page}", "" + page)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey);
        return this.http.get(url);
    }

    delete(id: string) {
        const url = this.apiUrl.concat(Constant.SYNC_TASK_DELETE).replace('{id}', id)
        return this.http.delete(url);
    }

    create(data: any) {
        const url = this.apiUrl.concat(Constant.SYNC_TASK_CREATE);
        return this.http.post(url, data);
    }

    update(data: any) {
        const url = this.apiUrl.concat(Constant.SYNC_TASK_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }

    getListStatus(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.SYNC_STATUS_GET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url)
    }
}
