import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { Constant as ContantDepartment } from '@app/core/constant/api-main/Constant';

@Injectable({
  providedIn: 'root'
})
export class ServiceDigitizedRecordsService {
  token:string;
  constructor(private http: HttpClient,
    public translate: TranslateService
  ) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  reportAPI = environment.REPORT_API_URL;

  getListDepartment(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {

    const url = this.mainApiUrl.concat(ContantDepartment.DEPARTMENT_LIST)
      .replace("{sortBy}", sortBy)
      .replace("{sortOrder}", sortOrder)
      .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }
  getData() {
    const url = 'http://localhost:3000/users'

    // const url = this.mainApiUrl.concat(ContantDepartment.DEPARTMENT_LIST)
    return this.http.get(url);
  }
  getDataDetail(id) {
    const url = 'http://localhost:3000/users/{id}'.replace("{id}",id)

    // const url = this.mainApiUrl.concat(ContantDepartment.DEPARTMENT_LIST)
    return this.http.get(url);
  }
}
