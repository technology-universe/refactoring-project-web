import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { InspectionConstant } from '@core/constant/api-main/inspection.const';

@Injectable({
    providedIn: 'root'
  })
  export class PlanService {
    systemApiUrl = environment.SYSTEM_API_URL;
    mainApiUrl = environment.MAIN_API_URL;
      
    constructor(private http: HttpClient) { }

    getListInspectionPlans(){
        const url = this.mainApiUrl.concat(InspectionConstant.LIST_INSPECTION_PLAN);    
        return this.http.get(url);
    }
  
    getListPagingInspectionPlans(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, year: string, fieldCode: string){
        const url = this.mainApiUrl.concat(InspectionConstant.LIST_PAGING_INSPECTION_PLAN)
                                              .replace("{page}", "" + page)
                                              .replace("{pageSize}", "" + pageSize)
                                              .replace("{sort}", sort)
                                              .replace("{sortBy}", sortBy)
                                              .replace("{searchKey}", searchKey)
                                              .replace("{year}", year)
                                              .replace("{fieldsCode}", fieldCode);    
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