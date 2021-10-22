import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';

import { PlanTargetModel } from '../models/plan-target.model';

@Injectable({
    providedIn: 'root'
})
export class PlanTargetService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.apiUrl.concat(Constant.INDICATOR_PLANTARGET_DETAIL).replace('{id}', id);
        return this.http.get(url, {headers: headers});
    }
    
    getByPlanId(plandId: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.apiUrl.concat(Constant.INDICATOR_PLANTARGET_PLANID).replace('{id}', plandId);
        return this.http.get(url, {headers: headers});
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
          const url = this.apiUrl.concat(Constant.INDICATOR_PLANTARGET_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: PlanTargetModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.apiUrl.concat(Constant.INDICATOR_PLANTARGET_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.apiUrl.concat(Constant.INDICATOR_PLANTARGET_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }
}
