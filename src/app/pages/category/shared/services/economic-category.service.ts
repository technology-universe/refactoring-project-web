import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { EconomicModel } from '../models/economic-category.model';

@Injectable({
    providedIn: 'root'
})
export class EconomicCategoryService {
    apiUrl = environment.MAIN_API_URL_LOCAL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
    }

    get_list() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.EC_GET_LIST)
        return this.http.get(url, { headers: headers });

    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
          const url = this.apiUrl.concat(Constant.EC_CREATE);
          return this.http.post(url, data, {headers: headers});
      
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.apiUrl.concat(Constant.EC_GET_BY_ID).replace('{id}', id);
        return this.http.get(url, {headers: headers});
      }
    

    update(data: EconomicModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.apiUrl.concat(Constant.EC_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
      
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.apiUrl.concat(Constant.EC_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
  
    }
}
