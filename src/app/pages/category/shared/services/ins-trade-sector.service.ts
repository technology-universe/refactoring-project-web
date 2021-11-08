import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { EconomicSectorModel } from '../models/economic-sector.model';
import { InsTradeSectorModel } from '../models/ins-trade-sector.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class InsTradeSectorService {
    mainApiUrl = environment.MAIN_API_URL;
    token: string
    userId: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)
        this.userId = CacheAll.getCookie(CacheConst.USER_ID)
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.mainApiUrl.concat(Constant.INSTRADESECTOR_DETAIL).replace('{id}', id);
        return this.http.get(url, {headers: headers});
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.mainApiUrl.concat(Constant.INSTRADESECTOR_SEARCH).replace("{sortBy}", sortBy)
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
      
          const url = this.mainApiUrl.concat(Constant.INSTRADESECTOR_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: InsTradeSectorModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.mainApiUrl.concat(Constant.INSTRADESECTOR_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.mainApiUrl.concat(Constant.INSTRADESECTOR_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }

    getListHide(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.INSTRADESECTOR_GET_HIDE).replace("{userId}", userId)
                                                            .replace("{sortBy}", sortBy)
                                                            .replace("{sortOrder}", sortOrder)
                                                            .replace("{searchKey}", searchKey)
        return this.http.get(url, { headers: headers });
    }

    getListShow(userId: string, sortBy: string, sortOrder: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.INSTRADESECTOR_GET_SHOW).replace("{userId}", userId)
                                                            .replace("{sortBy}", sortBy)
                                                            .replace("{sortOrder}", sortOrder)
                                                            .replace("{searchKey}", searchKey)
        return this.http.get(url, { headers: headers });
    }
}
