import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { InspectionConstant } from '@core/constant/api-main/inspection.const';

@Injectable({
    providedIn: 'root'
  })
  export class TeamService {
    systemApiUrl = environment.SYSTEM_API_URL;
    itdApiUrl = environment.ITD_API_URL;
  
    constructor(private http: HttpClient) { }
  
    getListPagingInspectionTeams(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string){
        const url = this.itdApiUrl.concat(InspectionConstant.LIST_PAGING_INSPECTION_TEAM)
                                              .replace("{page}", "" + page)
                                              .replace("{pageSize}", "" + pageSize)
                                              .replace("{sort}", sort)
                                              .replace("{sortBy}", sortBy)
                                              .replace("{searchKey}", searchKey).concat(extendUrl)    
        return this.http.get(url);
    }

    createInspectionTeam(data: any){      
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    readInspectionTeam(id: string){
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("{id}", id);    
        return this.http.get(url);
    }

    updateInspectionTeam(id: string, data: any){
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("{id}", id);    
        return this.http.put(url, data);
    }

    deleteInspectionTeam(id: string){
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }
    exportExcelTeam(year : string, code : string) {
        const url = this.itdApiUrl.concat(InspectionConstant.EXPORTEXCEL_INSPECTION_TEAM)
                                            .replace("{foundedYear}", year)
                                            .replace("{fieldsCode}",code);
        return this.http.get(url, { responseType: 'blob' } );
    }
}