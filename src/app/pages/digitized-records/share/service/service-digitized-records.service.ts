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
  token: string;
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
  getData(page, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', departmentCode) {

    let url = this.mainApiUrl.concat(ContantDepartment.GET_LIST_DOC_FILE_OLD)
      .replace("{page}", page)
      .replace("{sortBy}", sortBy)
      .replace("{sort}", sortOrder)
      .replace("{searchKey}", searchKey)
      .replace("{departmentCode}", encodeURIComponent(departmentCode))

    return this.http.get(url);
  }
  getDataDetail(id) {

    const url = this.mainApiUrl.concat(ContantDepartment.GET_DOC_By_ID_OLD).replace("{id}", id)
    return this.http.get(url);
  }
  updateDataDetail(id,data) {
    const url = this.mainApiUrl.concat(ContantDepartment.GET_DOC_By_ID_OLD).replace("{id}", id)
    return this.http.put(url,data);
  }
  createOldFile(data) {
    const url = this.mainApiUrl.concat(ContantDepartment.CREATE_DOC_FILE_OLD)
    return this.http.post(url,data);
  }
  delete(id) {
    const url = this.mainApiUrl.concat(ContantDepartment.GET_DOC_By_ID_OLD).replace("{id}", id)
    return this.http.delete(url);
  }
  // upload ???
  uploadFile(file) {
    const formData = new FormData();
    formData.append('Files', file);
    formData.append('FileType', 'PBOldDocFile');

    const url = this.systemApiUrl.concat(ContantDepartment.UPLOAD_DOC_FILE_OLD)
    return this.http.post(url,formData);
  }
}
