import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BusiProcConstant } from '@core/constant/api-main/BusiProcConstant';
import { CacheAll } from '@core/lib/cache';
import { ActionProcessModel, ActionProcStepModel, AdmstrProcedCriteriaModel, CriteriaModel, UpdateProcessModel } from '../models/bp.model';
import { ConstantReport } from '@app/core/constant/api-report/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class CertificateService {
  token: string;
  reportApiUrl = environment.REPORT_API_URL;

  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }

  //#region Certificates Management
  getListCertificates(){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.reportApiUrl.concat(ConstantReport.CERTIFICATE_GET_LIST);

    return this.http.get(url, {headers: headers});
  }

  getCertificateFileToView(admstrProcedId, dataCode){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.reportApiUrl.concat(ConstantReport.CERTIFICATE_GET_FILE_TO_VIEW)
                              .replace("{code}", dataCode)
                              .replace("{id}", admstrProcedId);

    return this.http.get(url, {headers: headers});
  }

  viewCertificates(path: string){
    let encodePath = encodeURIComponent(path);
    const url = this.reportApiUrl.concat(ConstantReport.CERTIFICATE_VIEW_FILE)
                              .replace("{path}", encodePath);
    return url;
  }

  deleteCertificateFileAfterView(path: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.reportApiUrl.concat(ConstantReport.CERTIFICATE_DELETE_FILE_AFTER_VIEW)
                              .replace("{path}", path);

    return this.http.delete(url, {headers: headers});
  }
  //#endregion
}
