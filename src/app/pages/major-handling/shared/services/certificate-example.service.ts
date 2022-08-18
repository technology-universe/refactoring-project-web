import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { BusiProcConstant } from '@app/core/constant/api-main/BusiProcConstant';

@Injectable({
  providedIn: 'root'
})
export class CertificateExampleService {
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  reportAPI = environment.REPORT_API_URL;
  catApiUrl = environment.CAT_API_URL;
  constructor(
    private http: HttpClient,
    public translate: TranslateService
  ) { }
  getListSampleCertificate() {
    const url = this.reportAPI.concat(LayerConstant.GET_LIST_SAMPLE_CERTIFICATE);
    return this.http.get(url);
  }
  getListAdmProcedSector() {
    const url = `${this.catApiUrl}${BusiProcConstant.GET_LIST_ADMPROCEDSECTOR}`
    return this.http.get<any>(url)
  }
  getAdmstrProced(admstrProcedSectorId) {
    const url = `${this.catApiUrl}${BusiProcConstant.GET_LIST_ADMSTRPROCED}?admstrProcedSectorId=${admstrProcedSectorId}`
    return this.http.get<any>(url)
  }
  getListLayer(searchKey: string) {
    const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA,FMITDE");
    return this.http.get(url);
  }
  submitCreateCertificate(data){
    const url = `${this.reportAPI}${LayerConstant.GET_LIST_SAMPLE_CERTIFICATE}`
    return this.http.post(url,data)
  }
  uploadFile(file){
    const formData = new FormData();
    formData.append('File', file);
    const url = `${this.reportAPI}${LayerConstant.IMPORT_CERT_SAMPLE}`
    return this.http.post(url,formData)
    
  }
}
