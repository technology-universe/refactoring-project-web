import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { InspectionConstant } from '@core/constant/api-main/inspection.const';

@Injectable({
    providedIn: 'root'
  })
  export class TeamService {
    systemApiUrl = environment.SYSTEM_API_URL;
    mainApiUrl = environment.MAIN_API_URL;
    token: string;
  
    constructor(private http: HttpClient) { 
      this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    }
  
    getListPagingInspectionTeams(page: number, sort: string, sortBy:string, searchKey: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
      
        const url = this.mainApiUrl.concat(InspectionConstant.LIST_PAGING_INSPECTION_TEAM)
                                              .replace("{page}", "" + page)
                                              .replace("{sort}", sort)
                                              .replace("{sortBy}", sortBy)
                                              .replace("{searchKey}", searchKey);    
        return this.http.get(url, {headers: headers});
    }

    createInspectionTeam(data: any){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
      
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("/{id}", "");    
        return this.http.post(url, data, {headers: headers});
    }

    readInspectionTeam(id: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
      
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("{id}", id);    
        return this.http.get(url, {headers: headers});
    }

    updateInspectionTeam(id: string, data: any){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
      
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("{id}", id);    
        return this.http.put(url, data, {headers: headers});
    }

    deleteInspectionTeam(id: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
      
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("{id}", id);    
        return this.http.delete(url, {headers: headers});
    }
}