import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { InspectionConstant } from '@core/constant/api-main/inspection.const';

@Injectable({
    providedIn: 'root'
  })
  export class PlanService {
    systemApiUrl = environment.SYSTEM_API_URL;
    mainApiUrl = environment.MAIN_API_URL;
    token: string;
  
    constructor(private http: HttpClient) { 
      this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    }
  
    getListPagingInspectionPlans(page: number, sort: string, sortBy:string, searchKey: string, fromDate: string, toDate: string){
        const url = this.mainApiUrl.concat(InspectionConstant.LIST_PAGING_INSPECTION_PLAN)
                                              .replace("{page}", "" + page)
                                              .replace("{sort}", sort)
                                              .replace("{sortBy}", sortBy)
                                              .replace("{searchKey}", searchKey)
                                              .replace("{fromDate}", fromDate)
                                              .replace("{toDate}", toDate);    
        return this.http.get(url);
    }

    createInspectionPlan(data: any){      
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    readInspectionPlan(id: string){      
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN)
                                              .replace("{id}", id);    
        return this.http.get(url);
    }

    updateInspectionPlan(id: string, data: any){      
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN)
                                              .replace("{id}", id);    
        return this.http.put(url, data);
    }

    deleteInspectionPlan(id: string){
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }
}