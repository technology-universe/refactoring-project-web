import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ScheduleConstant } from '@core/constant/api-main/ScheduleConstant';
import { ApiReturnModel } from '@shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';
import { WorkScheduleModel, ActionDayOffModel } from '../models/schedule.model';

@Injectable({
    providedIn: 'root'
})
export class ScheduleService {
    mainApiUrl = environment.MAIN_API_URL;
    token: string;

    constructor(private http: HttpClient, public translate: TranslateService) {
        this.token = CacheAll.getCache("token")
    }

    getListWorkSchedule(searchKey: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
        const url = this.mainApiUrl.concat(ScheduleConstant.LIST_WORK_SCHEDULE).replace("{searchKey}", searchKey);    
        return this.http.get(url, {headers: headers});
    }

    saveConfigWorkSchedule(data: WorkScheduleModel[]){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
        const url = this.mainApiUrl.concat(ScheduleConstant.SAVE_WORK_SCHEDULE);    
        return this.http.post(url, data, {headers: headers});
    }

    getListDayOffSchedule(searchKey: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
        const url = this.mainApiUrl.concat(ScheduleConstant.LIST_HOLIDAY_SCHEDULE).replace("{searchKey}", searchKey);    
        return this.http.get(url, {headers: headers});
    }

    getListPagingDayOffSchedule(page: number, sort: string, sortBy:string, searchKey: string){
      const headers = new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + this.token
      });
      
      const url = this.mainApiUrl.concat(ScheduleConstant.LIST_PAGING_HOLIDAY_SCHEDULE)
                                  .replace("{page}", "" + page)
                                  .replace("{sort}", sort)
                                  .replace("{sortBy}", sortBy)
                                  .replace("{searchKey}", searchKey);
      return this.http.get(url, {headers: headers});
    }

    createDayOffSchedule(data: ActionDayOffModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
        const url = this.mainApiUrl.concat(ScheduleConstant.CRUD_HOLIDAY_SCHEDULE).replace("/{id}", "");    
        return this.http.post(url, data, {headers: headers});
    }

    readDayOffSchedule(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
        const url = this.mainApiUrl.concat(ScheduleConstant.CRUD_HOLIDAY_SCHEDULE).replace("{id}", id);    
        return this.http.get(url, {headers: headers});
    }

    updateDayOffSchedule(id: string, data: ActionDayOffModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
        const url = this.mainApiUrl.concat(ScheduleConstant.CRUD_HOLIDAY_SCHEDULE).replace("{id}", id);    
        return this.http.put(url, data, {headers: headers});
    }

    deleteDayOffSchedule(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
        const url = this.mainApiUrl.concat(ScheduleConstant.CRUD_HOLIDAY_SCHEDULE).replace("{id}", id);    
        return this.http.delete(url, {headers: headers});
    }

}
