import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { TargetModel } from '../models/target.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class TargetService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    // Dữ liệu mẫu
    targets : TargetModel[] = [];

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
    }
    
    getList() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_LIST)
        return this.http.get(url, { headers: headers });
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_DETAIL).replace('{id}', id);
          return this.http.get(url, {headers: headers});
    }

    getByParentId(parentId: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_PARENTID).replace('{id}', parentId);
        return this.http.get(url, {headers: headers});
    }
    
    getByPlanId(planId: string, searchKey: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_PLANID).replace('{id}', planId)
            .replace('{searchKey}', searchKey);
        return this.http.get(url, {headers: headers});
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.DEPARTMENT_SEARCH).replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
                                                        .replace("{searchKey}", searchKey)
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
      
          const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }
    
    update(data: TargetModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }
}
