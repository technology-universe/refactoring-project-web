import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { SupermarketModel } from '../models/supermarket.model';

@Injectable({
    providedIn: 'root'
})
export class SupermarketService {
    sample: SupermarketModel = {
        id: '',
        code: '',
        stageCode: '',
        attachedFile: '',
        numOfEtlSupMark: '',
        numOfDslSupMark: '',
        numOfUpgSupMark: '',
        numOfSupMarkCanPln: '',
        totalSupMarkPln: '',
        requiredArea: '',
        costPlanning: '',
        isActive: '',
        stage: {
            id: '',
            code: '',
            name: '',
            createdAt: '',
            fromDate: '',
            toDate: '',
        },
        createdAt: '',
        updatedAt: '',
    }
    supermarketId: string
    apiUrl = environment.MAIN_API_URL;
    itpApiUrl = environment.ITP_API_URL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_SUPERMARKET_LIST).replace("{searchKey}", searchKey)
                                                        .replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
        return this.http.get(url, { headers: headers });
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
          const url = this.itpApiUrl + Constant.ITP_SUPERMARKET_CREATE;
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.itpApiUrl.concat(Constant.ITP_SUPERMARKET_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.itpApiUrl.concat(Constant.ITP_SUPERMARKET_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.itpApiUrl.concat(Constant.ITP_SUPERMARKET_DETAIL).replace('{id}', id);
        return this.http.get(url, {headers: headers});
    }

}
