import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { BusiProcConstant } from '@core/constant/api-main/BusiProcConstant';
import { RegexType } from '@shared/enums/auto-form-regex.enum';

@Injectable({
  providedIn: 'root'
})
export class ViolationInspectionTeamService {
  mainApiUrl = environment.MAIN_API_URL;
  systemApiUrl = environment.SYSTEM_API_URL;

  constructor(private http: HttpClient) { }
  //#region List, CRUD Violation
  getListViolation() {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_VIOLATION_INSPECTIONTEAM);
    return this.http.get(url);
  }

  getListPagingViolationInspectionTeam(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_VIOLATION_INSPECTIONTEAM)
                                .replace("{page}", "" + page)
                                .replace("{pageSize}", "" + pageSize)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);

    return this.http.get(url);
  }

  createvViolationInpectionTeam(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_VIOLATION_INSPECTIONTEAM).replace("/{id}", "");
    return this.http.post(url, data);
  }

  readViolationInpectionTeam(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_VIOLATION_INSPECTIONTEAM).replace("{id}", id);
    return this.http.get(url);
  }

  uơdatevViolationInpectionTeam(id: string, data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_VIOLATION_INSPECTIONTEAM).replace("{id}", id);
    return this.http.put(url, data);
  }

  deletevViolationInpectionTeam(id: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_VIOLATION_INSPECTIONTEAM).replace("{id}", id);
    return this.http.delete(url);
  }
  //#endregion
}
