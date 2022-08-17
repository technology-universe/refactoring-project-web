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
    pbApiUrl = environment.PB_API_URL;

    constructor(private http: HttpClient, public translate: TranslateService) { }

    getListWorkSchedule(searchKey: string){
      const url = this.pbApiUrl.concat(ScheduleConstant.LIST_WORK_SCHEDULE).replace("{searchKey}", searchKey);    
      return this.http.get(url);
    }

    saveConfigWorkSchedule(data: WorkScheduleModel[]){
      const url = this.pbApiUrl.concat(ScheduleConstant.SAVE_WORK_SCHEDULE);    
      return this.http.post(url, data);
    }

    getListDayOffSchedule(searchKey: string){
      const url = this.pbApiUrl.concat(ScheduleConstant.LIST_HOLIDAY_SCHEDULE).replace("{searchKey}", searchKey);    
      return this.http.get(url);
    }

    getListPagingDayOffSchedule(page: number, sort: string, sortBy:string, searchKey: string){
      const url = this.pbApiUrl.concat(ScheduleConstant.LIST_PAGING_HOLIDAY_SCHEDULE)
                                  .replace("{page}", "" + page)
                                  .replace("{sort}", sort)
                                  .replace("{sortBy}", sortBy)
                                  .replace("{searchKey}", searchKey);
      return this.http.get(url);
    }

    createDayOffSchedule(data: ActionDayOffModel) {
      const url = this.pbApiUrl.concat(ScheduleConstant.CRUD_HOLIDAY_SCHEDULE).replace("/{id}", "");    
      return this.http.post(url, data);
    }

    readDayOffSchedule(id: string) {
      const url = this.pbApiUrl.concat(ScheduleConstant.CRUD_HOLIDAY_SCHEDULE).replace("{id}", id);    
      return this.http.get(url);
    }

    updateDayOffSchedule(id: string, data: ActionDayOffModel) {
      const url = this.pbApiUrl.concat(ScheduleConstant.CRUD_HOLIDAY_SCHEDULE).replace("{id}", id);    
      return this.http.put(url, data);
    }

    deleteDayOffSchedule(id: string) {
      const url = this.pbApiUrl.concat(ScheduleConstant.CRUD_HOLIDAY_SCHEDULE).replace("{id}", id);    
      return this.http.delete(url);
    }
}
