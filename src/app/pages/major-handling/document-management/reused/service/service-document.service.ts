import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { BusiProcConstant } from '@app/core/constant/api-main/BusiProcConstant';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';
import { ConstantReport } from '@app/core/constant/api-report/Constant';
import { CacheAll } from '@app/core/lib/cache';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { statisticPBDoc } from '../model/model';


@Injectable({
  providedIn: 'root'
})
export class DocumentService {

  token: string;

  constructor(private http: HttpClient,
    public translate: TranslateService
  ) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  reportAPI = environment.REPORT_API_URL;
  createStatisticPBDoc(data: statisticPBDoc) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token,
    });
    const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORTPBDOC);

    return this.http.post(url, data, { headers: headers });
  }
  listPagingAdmstrDocs(statusCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.LIST_PAGING_DOCUMENT}&statuses=${statusCode}`
      .replace("{page}", "" + page)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey);
    return this.http.get(url, { headers: headers });
  }
  getDocsByID(id:string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.CRUD_DOCUMENT}`
      .replace("{id}", id);
    return this.http.get(url, { headers: headers });
  }
  getProcStepByID(idAdmstrProced:string,admstrProcedSectorId:string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_PROC_STEP_BY_ID}`
      .replace("{admstrProcedId}", idAdmstrProced)
      .replace("{admstrProcedSectorId}", admstrProcedSectorId);
    // console.log(url)
    return this.http.get(url, { headers: headers });
  }
  getProcStepLinkByID(idAdmstrProced:string,admstrProcedSectorId:string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_PROC_STEP_LINK_BY_ID}`
      .replace("{admstrProcedId}", idAdmstrProced)
      .replace("{admstrProcedSectorId}", admstrProcedSectorId);
    // console.log(url)
    return this.http.get(url, { headers: headers });
  }
  getLayerFields(layerCode, layerSubCode){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    if (!layerSubCode) layerSubCode = ""
    
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS).replace("{layer_code}", layerCode)
                                                                        .replace("{layer_subCode}", layerSubCode);
    return this.http.get(url, {headers: headers});
  }
  getApplicantByID(id:string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_APPLICANT_BY_ID}`
      .replace("{id}", id);
    return this.http.get(url, { headers: headers });
  }
  
}
