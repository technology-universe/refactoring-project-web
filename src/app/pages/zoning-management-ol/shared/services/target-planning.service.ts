import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { TargetPlanningModel, TargetResultModel } from '../models/target-planning.model';

@Injectable({
    providedIn: 'root'
})
export class TargetPlanningService {
    apiUrl = environment.MAIN_API_URL;
    systemUrl = environment.SYSTEM_API_URL;
    itpApiUrl = environment.ITP_API_URL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
    }
    getResultStatuses(typeCode: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.systemUrl.concat(Constant.GET_STATUS_BY_OBJCLASS).replace("{typeCode}", typeCode);
        return this.http.get(url, { headers: headers });
    }
    getList() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_LIST)
        return this.http.get(url, { headers: headers });
    }

    getListByPlan(planningId: string, classCode: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_GETBYPLAN).replace("{planId}", planningId)
            .replace("{classCode}", classCode)
        return this.http.get(url, { headers: headers });
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_DETAIL).replace('{id}', id);
        return this.http.get(url, {headers: headers});
    }

    search(sortBy: string, sortOrder: string, searchKey: string, planningId: string, classCode: string) {
        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_SEARCH).replace("{sortBy}", sortBy)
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
    
    importExcelTargetPlanning(objClassCode: string, planningId: string, formData: FormData) {
        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_IMPORT)
                                .replace("{objClassCode}", objClassCode)                                               
                                .replace("{planningId}", planningId);
    
        return this.http.post(url, formData);
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
          const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: TargetPlanningModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }

    // for target result
    getListTargetResult() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_RESULT_LIST)
        return this.http.get(url, { headers: headers });
    }

    getListTargetResultByPlan(planningId: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_RESULT_GETBYPLAN).replace("{planId}", planningId)
        return this.http.get(url, { headers: headers });
    }

    getDetailTargetResult(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_RESULT_DETAIL).replace('{id}', id);
        return this.http.get(url, {headers: headers});
    }

    searchTargetResult(sortBy: string, sortOrder: string, searchKey: string, planningId: string, classCode: string) {
        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_RESULT_SEARCH).replace("{sortBy}", sortBy)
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

    createTargetResult(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
          const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_RESULT_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }

    updateTargetResult(data: TargetResultModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_RESULT_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    deleteTargetResult(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.itpApiUrl.concat(Constant.ITP_TARGET_PLANNING_RESULT_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }
}
