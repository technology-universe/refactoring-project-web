import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { TimeModel } from '../models/time.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class TimeService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
    }

    getYear(){
        let formYear = 2020;
        let toYear = (new Date()).getFullYear() + 1;

        let years: string[] = [];
        for(let i = toYear ; i >= formYear ; --i){
            years.push(i.toString());
        }
        return years;
    }

    getOrigin(){
        let formYear = 2010;
        let toYear = (new Date()).getFullYear() + 1;

        let origins: string[] = [];
        for(let i = toYear ; i >= formYear ; --i){
            origins.push(i.toString());
        }
        return origins;
    }
    
    getList() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_TIME_LIST)
        return this.http.get(url, { headers: headers });
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.apiUrl.concat(Constant.INDICATOR_TIME_DETAIL).replace('{id}', id);
          return this.http.get(url, {headers: headers});
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        
    }

    create(data: any) {

    }

    update(data: TimeModel) {

    }

    delete(id: string) {

    }
}
