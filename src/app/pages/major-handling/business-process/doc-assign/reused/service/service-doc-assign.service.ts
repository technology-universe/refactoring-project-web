import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { BusiProcConstant } from '@app/core/constant/api-main/BusiProcConstant';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';
import { ConstantReport } from '@app/core/constant/api-report/Constant';
import { CacheAll } from '@app/core/lib/cache';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { statisticPBDoc } from '@app/pages/major-handling/shared/models/document.model';
import { Constant } from '@app/core/constant/api-system/Constant';


@Injectable({
  providedIn: 'root'
})
export class DocAssignService {

  token: string;

  constructor(private http: HttpClient,
    public translate: TranslateService
  ) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  reportAPI = environment.REPORT_API_URL;


  getLayerFields(layerCode, layerSubCode) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    if (!layerSubCode) layerSubCode = ""

    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS).replace("{layer_code}", layerCode)
      .replace("{layer_subCode}", layerSubCode);
    return this.http.get(url, { headers: headers });
  }
  getStatusDoc() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.GET_STATUS_OF_DOC);
    return this.http.get(url, { headers: headers });
  }
  listPagingAdmstrDocsByBaseStep(page, searchKey, pageSize, assignerId,StepCode) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    var url = `${this.mainApiUrl}${BusiProcConstant.LIST_DOCUMENT_PROC_STEP}${StepCode}`
      .replace("{page}", "" + page)
      .replace("{searchKey}", searchKey)
      .replace("{pageSize}", "" + pageSize)
      .replace("{assignerId}", "" + assignerId)

    url = url.replace(/&+/g, '&')
    // console.log(url);
    return this.http.get(url, { headers: headers });
  }
  listPagingAdmstrDocs(page: number, sort: string, sortBy: string, searchKey: string, urlJoint: string, pageSize: number) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    var url = `${this.mainApiUrl}${BusiProcConstant.LIST_PAGING_DOCUMENT_SIZE}${urlJoint}`
      .replace("{page}", "" + page)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{pageSize}", "" + pageSize);

    url = url.replace(/&+/g, '&')
    // console.log(url);
    return this.http.get(url, { headers: headers });
  }
  listAdmstrDocs(searchKey: string , urlJoint: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    var url = `${this.mainApiUrl}${BusiProcConstant.LIST_DOCUMENT}${urlJoint}`
      .replace("{searchKey}", searchKey)

    url = url.replace(/&+/g, '&')
    // console.log(url);
    return this.http.get(url, { headers: headers });
  }



}
