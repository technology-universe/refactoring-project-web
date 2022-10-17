import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

import { DiaryPlanningModel } from '../models/diary-planning.model';

@Injectable({
    providedIn: 'root'
})
export class DiaryPlanningService {
    apiUrl = environment.MAIN_API_URL;
    itpApiUrl = environment.ITP_API_URL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
    }

    getList() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_DIARY_PLANNING_LIST)
        return this.http.get(url, { headers: headers });
    }

    getListByPlan(planningId: string, classCode: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_DIARY_PLANNING_GETBYPLAN).replace("{planId}", planningId)
            .replace("{classCode}", classCode)
            .replace("{sortBy}", "updateAt")
            .replace("{sortOrder}", "desc")
        return this.http.get(url, { headers: headers });
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.itpApiUrl.concat(Constant.ITP_DIARY_PLANNING_DETAIL).replace('{id}', id);
        return this.http.get(url, {headers: headers});
    }

    search(sortBy: string, sortOrder: string, searchKey: string, planningId: string, classCode: string) {
        const url = this.itpApiUrl.concat(Constant.ITP_DIARY_PLANNING_SEARCH).replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
                                                        .replace("{searchKey}", searchKey)
                                                        .replace("{planningId}", planningId)
                                                        .replace("{classCode}", classCode)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
    
        return this.http.get(url, {headers: headers})
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
          const url = this.itpApiUrl.concat(Constant.ITP_DIARY_PLANNING_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: DiaryPlanningModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.itpApiUrl.concat(Constant.ITP_DIARY_PLANNING_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.itpApiUrl.concat(Constant.ITP_DIARY_PLANNING_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }
}
