import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { BusiProcConstant } from '@app/core/constant/api-main/BusiProcConstant';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';
import { ConstantReport } from '@app/core/constant/api-report/Constant';
import { CacheAll } from '@app/core/lib/cache';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { docDetail, statisticPBDoc } from '../models/document.model';
import { Constant as ContantDepartment } from '@app/core/constant/api-main/Constant';
import { Constant } from '@core/constant/api-map/Constant';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  token: string;

  private admstrProcedSector = new BehaviorSubject<docDetail>(null);
  admstrProcedSectorObservable = this.admstrProcedSector.asObservable();

  constructor(private http: HttpClient,
    public translate: TranslateService
  ) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  reportAPI = environment.REPORT_API_URL;

  sharedocumentDetail(data) {
    this.admstrProcedSector.next(data);
  }

  createStatisticPBDoc(data: statisticPBDoc) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token,
    });
    const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORTPBDOC);

    return this.http.post(url, data, { headers: headers });
  }
  listPagingAdmstrDocs(pageSize: number, page: number, sort: string, sortBy: string, searchKey: string, urlJoint: string) {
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
  // &statuses=${statusCode}
  getDocsByID(id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.CRUD_DOCUMENT}`
      .replace("{id}", id);
    return this.http.get(url, { headers: headers });
  }

  getDocsStepByID(id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.LIST_PROC_STEP_DOCID}`
      .replace("{documentId}", id);
    return this.http.get(url, { headers: headers });
  }
  getButtonDocs(id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.LIST_BUTTON_DOC}`
      .replace("{documentId}", id);
    return this.http.get(url, { headers: headers });
  }
  listBaseSteps(searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_BASE_STEP).replace("{searchKey}", searchKey);
    return this.http.get(url, { headers: headers });
  }
  getAdmstrProcedSectorById(id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_ADMSTR_PROCEDSECTOR_ID}`
      .replace("{id}", id);
    return this.http.get(url, { headers: headers });
  }
  getFormOfSubm() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_FORM_OF_SUBM}`;
    return this.http.get(url, { headers: headers });
  }
  // getProcStep() {
  //   const headers = new HttpHeaders({
  //     'Content-Type': 'application/json',
  //     'Authorization': 'Bearer ' + this.token
  //   });

  //   const url = `${this.mainApiUrl}${BusiProcConstant.GET_PROC_STEP}`
  //   // console.log(url)
  //   return this.http.get(url, { headers: headers });
  // }
  getProcStepByID(idAdmstrProced: string, admstrProcedSectorId: string) {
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
  getProcStepLinkByID(idAdmstrProced: string, admstrProcedSectorId: string) {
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
  getListAppraisalResult() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_APPRAISAL_RESULT}`
    // console.log(url)
    return this.http.get(url, { headers: headers });
  }
  updateAppraisal(data, id) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.mainApiUrl.concat(BusiProcConstant.PUT_APPRAISAL_DOCUMENT).replace("{id}", id);
    return this.http.put(url, data, { headers: headers });
  }
  createAppraisal(data) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.mainApiUrl.concat(BusiProcConstant.POST_APPRAISAL_DOCUMENT);
    return this.http.post(url, data, { headers: headers });
  }
  getListAssignee(nextProcStepLinkId) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_ASSIGNEE}`
      .replace('{nextProcStepLinkId}', nextProcStepLinkId)
    // console.log(url)
    return this.http.get(url, { headers: headers });
  }
  AssignDoc(data) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.mainApiUrl.concat(BusiProcConstant.ASSIGN_DOCUMENT);
    return this.http.post(url, data, { headers: headers });
  }
  getListCriteriaFile(sort: string, sortBy: string, searchKey: string, admstrProcedId: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_CRITERIA_FILE}`
      // .replace("{appraisalTypeCode}", appraisalTypeCode)
      .replace("{admstrProcedId}", admstrProcedId)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
    // .replace("{parentId}", "" + parentId)
    // console.log(url)
    return this.http.get(url, { headers: headers });
  }
  getListDocCriteriaFile(id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_CRITERIA_DOCUMENT}`
      .replace("{documentId}", id)

    // console.log(url)
    return this.http.get(url, { headers: headers });
  }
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
  getApplicantByID(id: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_APPLICANT_BY_ID}`
      .replace("{id}", id);
    return this.http.get(url, { headers: headers });
  }
  getAttachmentByID(id: string, page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    // /PBDocAttachment/listPaging?documentId={id}&pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_ATTACHMENT_BY_ID}`
      .replace("{id}", id)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{page}", "" + page)
      .replace("{pageSize}", "" + pageSize)


    return this.http.get(url, { headers: headers });
  }
  getListDepartment(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = this.mainApiUrl.concat(ContantDepartment.DEPARTMENT_LIST)
      .replace("{sortBy}", sortBy)
      .replace("{sortOrder}", sortOrder)
      .replace("{searchKey}", searchKey);
    return this.http.get(url, { headers: headers });
  }
  getListDistrict(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = `${this.mainApiUrl}${Constant.GET_LIST_DISTRICT}`
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)

    return this.http.get<any>(url, { headers: headers })
  }
  getListWardOfDistrictCode(districtCode: string = 'districtCode', sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = `${this.mainApiUrl}${ConstantReport.GET_LIST_WARD_OF_DISTRICT}`
      .replace('{districtCode}', districtCode)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)

    return this.http.get<any>(url, { headers: headers })
  }
  getListAdmProcedSector() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_ADMPROCEDSECTOR}`
    return this.http.get<any>(url, { headers: headers })
  }

  getListObjType() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_OBJTYPE_BY_OBJCLASS}`

    return this.http.get<any>(url, { headers: headers })
  }
  updateDocumentId(id, body) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = `${this.mainApiUrl}${BusiProcConstant.UPDATE_DOCUMENT}`.replace('{id}', id)
    return this.http.put(url, body, { headers: headers });
  }
  getInfoLayerById(layer, id) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_INFO_BY_BUSINESSCODE}`
      .replace('{code}', id)
      .replace('{layer}', layer)
    return this.http.get(url, { headers: headers });
  }
  downLoadLicense(id, bussinessCode) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token,
    });
    const url = `${this.reportAPI}${Constant.DOWNLOAD_LICENSE}`
      .replace('{id}', id)
      .replace('{code}', bussinessCode)

    return this.http.get(url, { headers: headers, responseType: 'blob' });
  }
  upLoadLicense(data) {
    const headers = new HttpHeaders({
      'accept': 'application/json',
      'Content-Type': 'application/json',
      // 'Content-Type': 'multipart/form-data',
      'Authorization': 'Bearer ' + this.token,
    });
    const url = `${this.reportAPI}${Constant.UPLOAD_LICENSE}`
    // const formData = new FormData();
    // formData.append('File', data);
    return this.http.post(url, data, { headers: headers });
  }
  getStatisticId(data) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token,
    });
    const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_DOCPROCSTEP);

    return this.http.post(url, data, { headers: headers });
  }
  // getDateObj(layer, code) {
  //   const headers = new HttpHeaders({
  //     'Content-Type': 'application/json',
  //     'Authorization': 'Bearer ' + this.token
  //   });
  //   const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_ADMPROCEDSECTOR}`
  //   return this.http.get<any>(url, { headers: headers })
  // }
  checkDataCallApiRecordPBDoc(data) {
    var url = "";
    if (data.deparmant != '' && data.deparmant != undefined) {
      url = `&departmentCode=${data.deparmant}`;
    }
    if (data.district != "") {
      url = url + `&districtCode=${data.district}`;
    }
    if (data.fromDate != "") {
      url = url + `&fromDate=${data.fromDate}`;
    }
    if (data.namePersonSubmit != "") {
      url = url + `&applicantName=${data.namePersonSubmit}`;
    }
    if (data.organization != "") {
      url = url + `&orgName=${data.organization}`;
    }
    if (data.receiptNumber != "") {
      url = url + `&receiptNumber=${data.receiptNumber}`;
    }
    if (data.sectors != "") {
      url = url + `&admstrProcedSectorId=${data.sectors}`;
    }
    if (data.toDate != "") {
      url = url + `&toDate=${data.toDate}`;
    }
    if (data.type != "") {
      url = url + `&actTypeCodes=${data.type}`;
    }
    if (data.typeSubmit != "") {
      url = url + `&formOfSubmCode=${data.typeSubmit}`;
    }
    if (data.unit != null) {
      // url = url + `&statuses=${}`;
    }
    if (data.ward != null) {
      url = url + `&wardCode=${data.ward}`;
    }

    return url
  }
}
