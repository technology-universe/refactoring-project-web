import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { IndustrialParkModel } from '../models/industrial-park.model';

@Injectable({
    providedIn: 'root'
})
export class IndustrialParkService {
    sample: IndustrialParkModel = {
        id: '',
        createdAt: '',
        code: '',
        stageCode: '',
        attachedFile: '',
        numOfNewIndPark: '',
        accOfIndPark: '',
        accOfIndParkLandArea: '',
        fillRate: '',
        priIndustry: '',
        maxArea: '',
        maxAreaAftExp: '',
        numOfNewIndParkExp: '',
        numOfUpgIndPark: '',
        siteCpstCost: '',
        infIvmCost: '',
        infIvmCostOutSide: '',
        upgIndParkCost: '',
        updatedAt: '',
        isActive: '',
        stage: {
            id: '',
            code: '',
            name: '',
            createdAt: '',
            fromDate: '',
            toDate: ''
        }
    }
    indParkId: string
    apiUrl = environment.MAIN_API_URL;
    itpApiUrl = environment.ITP_API_URL;
    catApiUrl = environment.CAT_API_URL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_INDUSTRIAL_PARK_LIST).replace("{searchKey}", searchKey)
                                                        .replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
        return this.http.get(url, { headers: headers });
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
          const url = this.itpApiUrl + Constant.ITP_INDUSTRIAL_PARK_CREATE;
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.itpApiUrl.concat(Constant.ITP_INDUSTRIAL_PARK_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.itpApiUrl.concat(Constant.ITP_INDUSTRIAL_PARK_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.itpApiUrl.concat(Constant.ITP_INDUSTRIAL_PARK_DETAIL).replace('{id}', id);
        return this.http.get(url, {headers: headers});
    }

    getCareers(sortBy: string, sortOrder: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.catApiUrl.concat(Constant.CAREER_LIST).replace("{searchKey}", searchKey)
                                                            .replace("{sortBy}", sortBy)
                                                            .replace("{sortOrder}", sortOrder)
          return this.http.get(url, {headers: headers});
    }
}
