import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { BusinessAdmstrUnitTypeModel } from '../models/business-admstr-unit-type.model';

@Injectable({
    providedIn: 'root'
})
export class BusinessAdmstrUnitTypeService {
    apiUrl = environment.MAIN_API_URL_LOCAL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
    }

    getList() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.BUSINESSADMSUNITTYPE_LIST)
        return this.http.get(url, { headers: headers });
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.apiUrl.concat(Constant.BUSINESSADMSUNITTYPE_DETAIL).replace('{id}', id);
        return this.http.get(url, {headers: headers});
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.BUSINESSADMSUNITTYPE_SEARCH).replace("{sortBy}", sortBy)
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
      
          const url = this.apiUrl.concat(Constant.BUSINESSADMSUNITTYPE_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: BusinessAdmstrUnitTypeModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.apiUrl.concat(Constant.BUSINESSADMSUNITTYPE_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.apiUrl.concat(Constant.BUSINESSADMSUNITTYPE_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }
}
