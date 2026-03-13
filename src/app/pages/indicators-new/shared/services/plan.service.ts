import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { PlanModel } from '../models/plan.model';

@Injectable({
    providedIn: 'root'
})

export class PlanService {
    
    apiUrl = environment.MAIN_API_URL;
    apiCAT = environment.CAT_API_URL;
    token: string;
    private headers = new HttpHeaders({'Content-Type': 'application/json','Authorization': 'Bearer ' + CacheAll.getCookie("token")});     
    plans : PlanModel[] = [];

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token");
    }

    getIndicatorList() {
        // const headers = new HttpHeaders({
        //   'Content-Type': 'application/json',
        //   'Authorization': 'Bearer ' + this.token
        // });        
        const url = this.apiCAT.concat(Constant.INDICATOR_GET_INDICATOR_LIST)
        return this.http.get(url, { headers: this.headers });
    }

    // child_map(data: any, prefix: string = ''){
    //     return data.map((item: any, i: number)=>{
    //     const stt = prefix ? `${prefix}.${i + 1}` : String(i + 1);
    //     return {
    //         stt,
    //         key : item['id'],
    //         title: item['name'],
    //         path: item['path'],
    //         type: item['allowPerm'],
    //         status: String(item['active']),
    //         seq: item['seq'],
    //         icon_url: item['iConUrl'],
    //         children: item['children']?.length ? this.child_map(item['children'], stt) : [],
    //     }            
    //     }); 
    // }    

    getDetail(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.apiUrl.concat(Constant.INDICATOR_PLAN_DETAIL).replace('{id}', id);
        return this.http.get(url, {headers: headers});
    }

    search(pageIndex: number, pageSize: number,sortBy: string, sortOrder: string, searchKey: string, type: string, reportId: string, year: string) {
        const url = this.apiUrl.concat(Constant.INDICATOR_GET_PLAN_LIST)
                                                        .replace("{pageIndex}", "" + pageIndex)
                                                        .replace("{pageSize}", "" + pageSize)
                                                        .replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
                                                        .replace("{searchKey}", searchKey)
                                                        .replace("{type}", type)
                                                        .replace("{reportId}", reportId)
                                                        .replace("{year}", year)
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
      
          const url = this.apiUrl.concat(Constant.INDICATOR_PLAN_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: PlanModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.apiUrl.concat(Constant.INDICATOR_PLAN_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.apiUrl.concat(Constant.INDICATOR_PLAN_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }
}
