import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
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
import { data } from 'jquery';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  token: string;

  private documentDetail = new BehaviorSubject<docDetail>(null);
  documentDetailObservable = this.documentDetail.asObservable();

  private refesDocumentDetail = new BehaviorSubject<boolean>(false)
  refesDocumentDetailObservable = this.refesDocumentDetail.asObservable();

  constructor(private http: HttpClient,
    public translate: TranslateService
  ) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  reportAPI = environment.REPORT_API_URL;

  sharedocumentDetail(data) {
    this.documentDetail.next(data);
  }

  shareRefesDocumentDetail(boolean){
    this.refesDocumentDetail.next(boolean)
  }


  createStatisticPBDoc(data: statisticPBDoc) {
    const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORTPBDOC);
    return this.http.post(url, data);
  }
  listPagingAdmstrDocs(pageSize: number, page: number, sort: string, sortBy: string, searchKey: string, urlJoint: string) {
    var url = `${this.mainApiUrl}${BusiProcConstant.LIST_PAGING_DOCUMENT_SIZE}${urlJoint}`
      .replace("{page}", "" + page)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{pageSize}", "" + pageSize);
    url = url.replace(/&+/g, '&')
    // console.log(url);
    return this.http.get(url);
  }
  // &statuses=${statusCode}
  getDocsByID(id: string) {
    const url = `${this.mainApiUrl}${BusiProcConstant.CRUD_DOCUMENT}`
      .replace("{id}", id);
    return this.http.get(url);
  }

  getDocsStepByID(id: string) {
    const url = `${this.mainApiUrl}${BusiProcConstant.LIST_PROC_STEP_DOCID}`
      .replace("{documentId}", id);
    return this.http.get(url);
  }
  getButtonDocs(id: string) {
    const url = `${this.mainApiUrl}${BusiProcConstant.LIST_BUTTON_DOC}`
      .replace("{documentId}", id);
    return this.http.get(url);
  }
  listBaseSteps(searchKey: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_BASE_STEP).replace("{searchKey}", searchKey);
    return this.http.get(url);
  }
  getAdmstrProcedSectorById(id: string) {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_ADMSTR_PROCEDSECTOR_ID}`
      .replace("{id}", id);
    return this.http.get(url);
  }
  getFormOfSubm() {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_FORM_OF_SUBM}`;
    return this.http.get(url);
  }
  // getProcStep() {
  //   const headers = new HttpHeaders({
  //     'Content-Type': 'application/json',
  //     'Authorization': 'Bearer ' + this.token
  //   });

  //   const url = `${this.mainApiUrl}${BusiProcConstant.GET_PROC_STEP}`
  //   // console.log(url)
  //   return this.http.get(url);
  // }
  getProcStepByID(idAdmstrProced: string, admstrProcedSectorId: string) {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_PROC_STEP_BY_ID}`
      .replace("{admstrProcedId}", idAdmstrProced)
      .replace("{admstrProcedSectorId}", admstrProcedSectorId);
    // console.log(url)
    return this.http.get(url);
  }
  getProcStepLinkByID(idAdmstrProced: string, admstrProcedSectorId: string) {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_PROC_STEP_LINK_BY_ID}`
      .replace("{admstrProcedId}", idAdmstrProced)
      .replace("{admstrProcedSectorId}", admstrProcedSectorId);
    // console.log(url)
    return this.http.get(url);
  }
  getListAppraisalResult() {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_APPRAISAL_RESULT}`
    // console.log(url)
    return this.http.get(url);
  }
  updateAppraisal(data, id) {
    const url = this.mainApiUrl.concat(BusiProcConstant.PUT_APPRAISAL_DOCUMENT).replace("{id}", id);
    return this.http.put(url, data);
  }
  createAppraisal(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.POST_APPRAISAL_DOCUMENT);
    return this.http.post(url, data);
  }
  getListAssignee(nextProcStepLinkId) {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_ASSIGNEE}`
      .replace('{nextProcStepLinkId}', nextProcStepLinkId)
    // console.log(url)
    return this.http.get(url);
  }
  AssignDoc(data) {
    const url = this.mainApiUrl.concat(BusiProcConstant.ASSIGN_DOCUMENT);
    return this.http.post(url, data);
  }
  getListCriteriaFile(sort: string, sortBy: string, searchKey: string, admstrProcedId: string) {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_CRITERIA_FILE}`
      // .replace("{appraisalTypeCode}", appraisalTypeCode)
      .replace("{admstrProcedId}", admstrProcedId)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
    // .replace("{parentId}", "" + parentId)
    // console.log(url)
    return this.http.get(url);
  }
  getListDocCriteriaFile(id: string) {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_CRITERIA_DOCUMENT}`
      .replace("{documentId}", id)
    // console.log(url)
    return this.http.get(url);
  }
  getLayerFields(layerCode, layerSubCode) {

    if (!layerSubCode) layerSubCode = ""

    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS).replace("{layer_code}", layerCode)
      .replace("{layer_subCode}", layerSubCode);
    return this.http.get(url);
  }
  getApplicantByID(id: string) {


    const url = `${this.mainApiUrl}${BusiProcConstant.GET_APPLICANT_BY_ID}`
      .replace("{id}", id);
    return this.http.get(url);
  }
  getAttachmentByID(id: string, page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {

    // /PBDocAttachment/listPaging?documentId={id}&pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_ATTACHMENT_BY_ID}`
      .replace("{id}", id)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{page}", "" + page)
      .replace("{pageSize}", "" + pageSize)


    return this.http.get(url);
  }
  downloadAttachmentByID(id: string, fileName: string){
    const url = `${this.mainApiUrl}${BusiProcConstant.DOWNLOAD_ATTACHMENT_BY_ID}`
      .replace("{id}", id);

    this.http.get(url, {responseType: 'blob'}).subscribe((res: Blob)=>{
      saveAs(res, fileName);
    });

    /* this.http.get(url, {observe: 'response', responseType: 'blob'}).subscribe((res)=>{
      saveAs(res.body, fileName);
    }); */

  }
  getListDepartment(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {

    const url = this.mainApiUrl.concat(ContantDepartment.DEPARTMENT_LIST)
      .replace("{sortBy}", sortBy)
      .replace("{sortOrder}", sortOrder)
      .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }
  getListDistrict(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {

    const url = `${this.mainApiUrl}${Constant.GET_LIST_DISTRICT}`
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)

    return this.http.get<any>(url)
  }
  getListWardOfDistrictCode(districtCode: string = 'districtCode', sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {

    const url = `${this.mainApiUrl}${ConstantReport.GET_LIST_WARD_OF_DISTRICT}`
      .replace('{districtCode}', districtCode)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)

    return this.http.get<any>(url)
  }
  getListAdmProcedSector() {

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_ADMPROCEDSECTOR}`
    return this.http.get<any>(url)
  }

  getListObjType() {

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_OBJTYPE_BY_OBJCLASS}`

    return this.http.get<any>(url)
  }
  updateDocumentId(id, body) {

    const url = `${this.mainApiUrl}${BusiProcConstant.UPDATE_DOCUMENT}`.replace('{id}', id)
    return this.http.put(url, body);
  }
  getInfoLayerById(layer, id) {

    const url = `${this.mainApiUrl}${BusiProcConstant.GET_INFO_BY_BUSINESSCODE}`
      .replace('{code}', id)
      .replace('{layer}', layer)
    return this.http.get(url);
  }
  downLoadLicense(id, bussinessCode) {

    const url = `${this.reportAPI}${Constant.DOWNLOAD_LICENSE}`
      .replace('{id}', id)
      .replace('{code}', bussinessCode)

    return this.http.get(url, { responseType: 'blob' });
  }
  upLoadLicense(data) {

    const url = `${this.reportAPI}${Constant.UPLOAD_LICENSE}`

    return this.http.post(url, data);
  }
  getStatisticId(data) {

    const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_DOCPROCSTEP);

    return this.http.post(url, data);
  }
  // getDateObj(layer, code) {
  //   const headers = new HttpHeaders({
  //     'Content-Type': 'application/json',
  //     'Authorization': 'Bearer ' + this.token
  //   });
  //   const url = `${this.mainApiUrl}${BusiProcConstant.GET_LIST_ADMPROCEDSECTOR}`
  //   return this.http.get<any>(url)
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
