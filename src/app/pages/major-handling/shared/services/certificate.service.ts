import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { ConstantReport } from '@app/core/constant/api-report/Constant';
import { CertificateConstant } from '@app/core/constant/api-main/certificate.const';
import { FilterCertificateModel } from '../models/certificate.model';

@Injectable({
  providedIn: 'root'
})
export class CertificateService {
  reportApiUrl = environment.REPORT_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  pbApiUrl = environment.PB_API_URL;

  constructor(private http: HttpClient) { }

  //#region Certificates Management
  getListCertificates(){    
    const url = this.reportApiUrl.concat(ConstantReport.CERTIFICATE_GET_LIST);

    return this.http.get(url);
  }

  getCertificateFileToView(admstrProcedId, dataCode){
    const url = this.reportApiUrl.concat(ConstantReport.CERTIFICATE_GET_FILE_TO_VIEW)
                              .replace("{code}", dataCode)
                              .replace("{id}", admstrProcedId);

    return this.http.get(url);
  }

  viewCertificates(path: string){
    let encodePath = encodeURIComponent(path);
    const url = this.reportApiUrl.concat(ConstantReport.CERTIFICATE_VIEW_FILE)
                              .replace("{path}", encodePath);
    return url;
  }

  deleteCertificateFileAfterView(path: string){
    const url = this.reportApiUrl.concat(ConstantReport.CERTIFICATE_DELETE_FILE_AFTER_VIEW)
                              .replace("{path}", path);

    return this.http.delete(url);
  }
  //#endregion

  //#region PB Certificate
  getListPBCert(searchKey: string){
    const url = this.pbApiUrl.concat(CertificateConstant.LIST_CERTIFICATE).replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  getListPagingPBCert(page: number, sort: string, sortBy:string, searchKey: string, filter: FilterCertificateModel){
    const url = this.pbApiUrl.concat(CertificateConstant.LIST_PAGING_CERTIFICATE)
                                  .replace("{page}", "" + page)
                                  .replace("{sort}", sort)
                                  .replace("{sortBy}", sortBy)
                                  .replace("{searchKey}", searchKey)
                                  .replace("{certTypeCode}", filter.certType ? filter.certType : "")
                                  .replace("{statuses}", filter.status ? filter.status : "")
                                  .replace("{actTypeCodes}", filter.actType ? filter.actType : "");

    return this.http.get(url);
  }

  createPBCert(data){
    const url = this.pbApiUrl.concat(CertificateConstant.CRUD_CERTIFICATE).replace("/{id}", "");
    return this.http.post(url, data);
  }

  readPBCert(id: string){
    const url = this.pbApiUrl.concat(CertificateConstant.CRUD_CERTIFICATE).replace("{id}", id);
    return this.http.get(url);
  }

  updatePBCert(id: string, data){
    const url = this.pbApiUrl.concat(CertificateConstant.CRUD_CERTIFICATE).replace("{id}", id);
    return this.http.put(url, data);
  }

  deletePBCert(id: string){
    const url = this.pbApiUrl.concat(CertificateConstant.CRUD_CERTIFICATE).replace("{id}", id);
    return this.http.delete(url);
  }
  //#endregion
}
