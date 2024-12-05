import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BusiProcConstant } from '@app/core/constant/api-main/BusiProcConstant';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';
import { ConstantReport } from '@app/core/constant/api-report/Constant';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { docDetail, statisticPBDoc } from '../models/document.model';
import { Constant as ContantDepartment } from '@app/core/constant/api-main/Constant';
import { Constant } from '@core/constant/api-map/Constant';
import { BehaviorSubject, Observable } from 'rxjs';
import { GlobalVariables } from '@app/core/constant/global-variables';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private documentDetail = new BehaviorSubject<docDetail>(null);
  documentDetailObservable = this.documentDetail.asObservable();

  private refesDocumentDetail = new BehaviorSubject<boolean>(false)
  refesDocumentDetailObservable = this.refesDocumentDetail.asObservable();

  constructor(private http: HttpClient, public translate: TranslateService) { }

  systemApiUrl = environment.SYSTEM_API_URL;
  mainApiUrl = environment.MAIN_API_URL;
  itdApiUrl = environment.ITD_API_URL;
  catApiUrl = environment.CAT_API_URL;
  reportAPI = environment.REPORT_API_URL;
  pbApiUrl = environment.PB_API_URL;
  downloadFileApiUrl = environment.DOWNLOAD_FILE_API_URL;

  getPromotionDetailByCode(code: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_PROMOTION_DETAIL_BY_CODE}`
      .replace("{code}", code);
    return this.http.get(url);
  }

  sharedocumentDetail(data) {
    this.documentDetail.next(data);
  }

  shareRefesDocumentDetail(boolean) {
    this.refesDocumentDetail.next(boolean)
  }

  createStatisticPBDoc(data: statisticPBDoc) {
    const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORTPBDOC);
    return this.http.post(url, data);
  }

  listPagingAdmstrDocs(pageSize: number, page: number, sort: string, sortBy: string, searchKey: string, urlJoint: string) {
    var url = `${this.pbApiUrl}${BusiProcConstant.LIST_PAGING_DOCUMENT_SIZE}${urlJoint}`
      .replace("{page}", "" + page)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{pageSize}", "" + pageSize);
    url = url.replace(/&+/g, '&')
    return this.http.get(url);
  }

  listPagingPromotion(pageSize: number, page: number, sort: string, sortBy: string, searchKey: string, urlJoint: string) {
    var url = `${this.pbApiUrl}${BusiProcConstant.LIST_PAGING_PROMOTION}${urlJoint}`
      .replace("{page}", "" + page)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{pageSize}", "" + pageSize);
    url = url.replace(/&+/g, '&')
    return this.http.get(url);
  }

  getDocsByID(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.CRUD_DOCUMENT}`
      .replace("{id}", id);
    return this.http.get(url);
  }

  getDocsStepByID(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.LIST_PROC_STEP_DOCID}`
      .replace("{documentId}", id);
    return this.http.get(url);
  }

  exportExcelProcessingStatus(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.LIST_PROC_STEP_DOCID_EXCEL}`
      .replace("{documentId}", id);
    return this.http.get(url, { responseType: 'blob' });
  }

  setProcessStatusDocsStepById(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.UPDATE_PROC_STEP_PROCESS_STATUS_DOCID}`.replace('{id}', id);
    return this.http.put(url, null);
  }

  getButtonDocs(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.LIST_BUTTON_DOC}`
      .replace("{documentId}", id);
    return this.http.get(url);
  }

  listBaseSteps(searchKey: string, sort: string = "asc", sortBy: string = "seqNum") {
    const url = this.pbApiUrl.concat(BusiProcConstant.LIST_BASE_STEP)
    .replace("{searchKey}", searchKey)
    .replace("{sort}", sort)
    .replace("{sortBy}", sortBy);
    return this.http.get(url);
  }

  getAdmstrProcedSectorById(id: string) {
    const url = `${this.catApiUrl}${BusiProcConstant.GET_ADMSTR_PROCEDSECTOR_ID}`
      .replace("{id}", id);
    return this.http.get(url);
  }

  getFormOfSubm() {
    const url = `${this.catApiUrl}${BusiProcConstant.GET_FORM_OF_SUBM}`;
    return this.http.get(url);
  }

  getProcStepByID(idAdmstrProced: string, admstrProcedSectorId: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_PROC_STEP_BY_ID}`
      .replace("{admstrProcedId}", idAdmstrProced)
      .replace("{admstrProcedSectorId}", admstrProcedSectorId);
    return this.http.get(url);
  }

  getProcStepLinkByID(idAdmstrProced: string, admstrProcedSectorId: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_PROC_STEP_LINK_BY_ID}`
      .replace("{admstrProcedId}", idAdmstrProced)
      .replace("{admstrProcedSectorId}", admstrProcedSectorId);
    return this.http.get(url);
  }

  getListAppraisalResult() {
    const url = `${this.catApiUrl}${BusiProcConstant.GET_LIST_APPRAISAL_RESULT}`
    return this.http.get(url);
  }
  updateAppraisal(data, id) {
    const url = this.pbApiUrl.concat(BusiProcConstant.PUT_APPRAISAL_DOCUMENT).replace("{id}", id);
    return this.http.put(url, data);
  }
  createAppraisal(data) {
    const url = this.pbApiUrl.concat(BusiProcConstant.POST_APPRAISAL_DOCUMENT);
    return this.http.post(url, data);
  }
  getListAssignee(nextProcStepLinkId) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_LIST_ASSIGNEE}`
      .replace('{nextProcStepLinkId}', nextProcStepLinkId)
    return this.http.get(url);
  }

  getPromotionResult(){
    const url = `${this.catApiUrl}${BusiProcConstant.GET_PROMOTION_RESULT}`
  return this.http.get(url);
  }

  getSynchronize(){
    const url = `${this.catApiUrl}${BusiProcConstant.GET_SYNCHRONIZE}`
  return this.http.get(url);
  }

  getListPagingPromotionResult(pageSize: number, page: number, sort: string, sortBy: string, searchKey: string, prCode: string, synchronizeCode: string,userId: string) {
    var url = `${this.pbApiUrl}${BusiProcConstant.LIST_PAGING_PROMOTION_RESULT}`
      .replace("{page}", "" + page)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{pageSize}", "" + pageSize)
      .replace("{prCode}", "" + prCode)
      .replace("{synchronizeCode}", "" + synchronizeCode)
      .replace("{userId}", "" + userId);
    url = url.replace(/&+/g, '&')
    return this.http.get(url);
  }

  getPromotionResultById(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_PROMOTION_RESULT_BY_ID}`
      .replace("{id}", id)
    return this.http.get(url);
  }
  AssignDoc(data) {
    const url = this.pbApiUrl.concat(BusiProcConstant.ASSIGN_DOCUMENT);
    return this.http.post(url, data);
  }
  PromotionAssignDoc(data) {
    const url = this.pbApiUrl.concat(BusiProcConstant.PROMOTION_ASSIGN_DOCUMENT);
    return this.http.post(url, data);
  }

  getListCriteriaFile(sort: string, sortBy: string, searchKey: string, admstrProcedId: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_LIST_CRITERIA_FILE}`
      .replace("{admstrProcedId}", admstrProcedId)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)

    return this.http.get(url);
  }

  getListDocCriteriaFile(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_LIST_CRITERIA_DOCUMENT}`
      .replace("{documentId}", id)
    return this.http.get(url);
  }

  getLayerFields(layerCode, layerSubCode) {

    if (!layerSubCode) layerSubCode = ""

    const url = this.systemApiUrl.concat(LayerConstant.LAYER_GET_FIELDS).replace("{layer_code}", layerCode)
      .replace("{layer_subCode}", layerSubCode);
    return this.http.get(url);
  }

  getApplicantByID(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_APPLICANT_BY_ID}`
      .replace("{id}", id);
    return this.http.get(url);
  }

  getAttachmentByID(id: string, page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_ATTACHMENT_BY_ID}`
      .replace("{id}", id)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{page}", "" + page)
      .replace("{pageSize}", "" + pageSize)

    return this.http.get(url);
  }

  getAttachmentByFileType(fileType: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_ATTACHMENT_BY_FILE_TYPE}`
      .replace("{fileType}", fileType)


    return this.http.get(url);
  }

  downloadAttachmentByID(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.DOWNLOAD_ATTACHMENT_BY_ID}`
      .replace("{id}", id);

    return this.http.get(url, { observe: 'response', responseType: 'blob' });
  }

  generateAttachmentURL(fileName: string) {
    const url = `${this.downloadFileApiUrl}${BusiProcConstant.DOWNLOAD_ATTACHMENT_BY_FILENAME}`
      .replace("{fileName}", fileName);

    return url;
  }

  generateLegalAttachmentURL(fileName: string) {
    const url = `${this.downloadFileApiUrl}${BusiProcConstant.DOWNLOAD_LEGAL_BY_FILENAME}`
      .replace("{fileName}", fileName);

    return url;
  }

  getListDepartment(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
    const url = this.catApiUrl.concat(ContantDepartment.DEPARTMENT_LIST)
      .replace("{sortBy}", sortBy)
      .replace("{sortOrder}", sortOrder)
      .replace("{searchKey}", searchKey);

    return this.http.get(url);
  }
  getListDistrict(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
    const url = `${this.catApiUrl}${Constant.GET_LIST_DISTRICT}`
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)
      .replace('{provinceCode}', GlobalVariables.provinceCode)

    return this.http.get<any>(url)
  }

  getListWardOfDistrictCode(districtCode: string = 'districtCode', sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
    const url = `${this.catApiUrl}${ConstantReport.GET_LIST_WARD_OF_DISTRICT}`
      .replace('{districtCode}', districtCode)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey)

    return this.http.get<any>(url)
  }

  getListAdmProcedSector() {
    const url = `${this.catApiUrl}${BusiProcConstant.GET_LIST_ADMPROCEDSECTOR}`
    return this.http.get<any>(url)
  }
  getAdmstrProced(admstrProcedSectorId) {
    const url = `${this.catApiUrl}${BusiProcConstant.GET_LIST_ADMSTRPROCED}?admstrProcedSectorId=${admstrProcedSectorId}`
    return this.http.get<any>(url)
  }
  getListObjType() {
    const url = `${this.catApiUrl}${BusiProcConstant.GET_OBJTYPE_BY_OBJCLASS}`
    return this.http.get<any>(url)
  }

  updateDocumentId(id, body) {
    const url = `${this.pbApiUrl}${BusiProcConstant.UPDATE_DOCUMENT}`.replace('{id}', id)
    return this.http.put(url, body);
  }

  getInfoLayerById(layer, id) {
    const url = `${this.itdApiUrl}${BusiProcConstant.GET_INFO_BY_BUSINESSCODE}`
      .replace('{code}', id.trim())
      .replace('{layer}', layer);

    return this.http.get(url);
  }
  downLoadLicense(id, bussinessCode) {
    const url = `${this.reportAPI}${Constant.DOWNLOAD_LICENSE}`
      .replace('{id}', id)
      .replace('{code}', bussinessCode);

    return this.http.get(url, { responseType: 'blob' });
  }

  upLoadLicense(data) {
    const url = `${this.reportAPI}${Constant.UPLOAD_LICENSE}`
    return this.http.post(url, data);
  }

  getListDocType() {
    const url = `${this.catApiUrl}${BusiProcConstant.GET_LIST_DOC_TYPE}`
    return this.http.get<any>(url)
  }

  uploadPBDocumentFile(
    file: any
  ) {
    const url = this.pbApiUrl.concat(BusiProcConstant.UPLOAD_PBDOCUMENT_FILE);

    const formData = new FormData();
    formData.append("File", file);

    return this.http.post(url, formData);
  }

  deleteByPBDocumentFile(
    file: any
  ) {
    const url = this.pbApiUrl.concat(BusiProcConstant.PBDOCUMENT_DELETE_BY_EXCEL_FILE);

    const formData = new FormData();
    formData.append("file", file);

    const options = {
      body: formData
    };

    return this.http.request('DELETE', url, options);
  }

  deleteDocsByID(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.CRUD_DOCUMENT}`
      .replace("{id}", id);
    return this.http.delete(url);
  }

  deleteDocsByListCode(codes: string[]) {
    const url = `${this.pbApiUrl}${BusiProcConstant.PBDOCUMENT_DELETE_BY_LIST_CODE}`;
    const options = {
      body: { codes: codes }
    };
    return this.http.request('DELETE', url, options);
  }

  getDocDataConfiguration(userId: string) {
    const url = this.pbApiUrl.concat(BusiProcConstant.PB_CONFIG_TOOL_DOC).replace('{userId}', userId);
    return this.http.get(url);
  }

  loadListDocAssginee(admstrProcedId: string) {
    const url = this.systemApiUrl.concat(BusiProcConstant.LIST_DOC_ASSIGNEE).replace("{admstrProcedId}", admstrProcedId);
    return this.http.get(url);
  }

  createDocDataConfiguration(data: any) {
    const url = this.pbApiUrl.concat(BusiProcConstant.PB_CONFIG_TOOL_DOC_CRUD);
    return this.http.post(url, data);
  }

  deleteDocDataConfiguration(userId: any) {
    const url = this.pbApiUrl.concat(BusiProcConstant.PB_CONFIG_TOOL_DOC).replace('{userId}', userId);
    return this.http.delete(url);
  }

  createListDoc(data) {
    const url = `${this.pbApiUrl}${BusiProcConstant.PB_LIST_DOC}`;
    return this.http.post(url, data);
  }

  getStatisticId(data) {
    const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_DOCPROCSTEP);
    return this.http.post(url, data);
  }
  getListEform(admstrProcedSectorId, admstrProcedId) {
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_LIST_EFORM}?admstrProcedSectorId=${admstrProcedSectorId}&admstrProcedId=${admstrProcedId}`
    return this.http.get(url);
  }

  LoadInfoProcStepEform(id, documentId) {
    const url = `${this.pbApiUrl}${BusiProcConstant.LOAD_INFO_PROC_STEP_EFORM_DETAIL}`
      .replace('{documentId}', documentId)
      .replace('{procStepEFormId}', id)
    return this.http.get(url);
  }

  downloadProcStepEform(url: string): Observable<Blob> {
    return this.http.get(url, {
      responseType: "blob"
    });
  }
  // PBDocEFormData?documentId={documentId}&procStepEFormId={procStepEFormId}
  getListProcStepEform(id) {
    const url = `${this.pbApiUrl}${BusiProcConstant.LIST_PROC_STEP_EFORM_DETAIL}`.replace('{procStepEFormId}', id)
    return this.http.get(url);
  }

  uploadFileDocument(data) {
    const url = `${this.pbApiUrl}${BusiProcConstant.UPLOAD_FILE_DOCUMENT_CREATE}`;
    return this.http.post(url, data);
  }

  getFileDocumentDetail(documentCode) {
    const url = `${this.pbApiUrl}${BusiProcConstant.UPLOAD_FILE_DOCUMENT_DETAIL}`.replace('{documentCode}', documentCode)
    return this.http.get(url);
  }

  saveEformData(data) {
    const url = `${this.pbApiUrl}${BusiProcConstant.EFORM_DATA}`
    return this.http.post(url, data);
  }
  createEformData(eId, documentId) {
    const url = `${this.pbApiUrl}${BusiProcConstant.CREATE_EFORM_DATA}`
      .replace('{eformId}', eId)
      .replace('{documentId}', documentId)


    return this.http.get(url);
  }
  getUrlSrc(path) {
    // let encodePath = encodeURIComponent(path);
    // const url = `${this.pbApiUrl}${BusiProcConstant.GET_EFORM_PATH}?path=${path}`
    //   .replace("{path}", encodePath);
    const url = `${this.pbApiUrl}${BusiProcConstant.GET_EFORM_PATH}/${path}`;
    return url;
    // return this.http.get(url);

  }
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
    if (data.admstrProced != "") {
      url = url + `&admstrProcedCode=${data.admstrProced}`;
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
    if (data.ward != null) {
      url = url + `&wardCode=${data.ward}`;
    }
    return url;
  }

  downloadCriterial(docmentId) {
    const url = `${this.pbApiUrl}${Constant.DOWNLOAD_CRITERIAL}`
      .replace('{docmentId}', docmentId)

    return this.http.get(url, { responseType: 'blob'});
  }

  downloadPromotionResult(promotionResultId) {
    const url = `${this.pbApiUrl}${Constant.DOWNLOAD_PROMOTION_RESULT}`
      .replace('{promotionResultId}', promotionResultId)

    return this.http.get(url, { responseType: 'blob'});
  }

  uploadScanDocumentFile(data, endpoint, urlExtend) {
    const url = `${this.pbApiUrl}${BusiProcConstant.UPDATE_SCAN_DOCUMENT_SCAN}/${endpoint}${urlExtend}`;
    return this.http.post(url, data);
  }

  getListScanDocumentFile(documentCode) {
    const url = `${this.pbApiUrl}${BusiProcConstant.LIST_UPDATE_SCAN_DOCUMENT_SCAN}`
      .replace('{documentCode}', documentCode);

    return this.http.get(url);
  }

  createDocNumber(data) {
    const url = `${this.pbApiUrl}${BusiProcConstant.PB_DOC_NUMBER}`;
    return this.http.post(url, data);
  }

  updateDocNumber(id: string, data) {
    const url = `${this.pbApiUrl}${BusiProcConstant.PB_CRUD_DOC_NUMBER}`.replace('{id}', id);
    return this.http.put(url, data);
  }

  readDocNumberById(id: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.PB_CRUD_DOC_NUMBER}`.replace('{id}', id);
    return this.http.get(url);
  }

  getDocNumberByDocCode(documentCode: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.PB_DOC_NUMBER_BY_DOC_CODE}`.replace('{documentCode}', documentCode);
    return this.http.get(url);
  }

  getDocumentOfficeResult(documentCode: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.PB_DOCUMENT_RESULT}`.replace('{code}', documentCode);
    return this.http.get(url);
  }

  getDocumentEgovResult(documentCode: string) {
    const url = `${this.pbApiUrl}${BusiProcConstant.PB_DOCUMENT_EGOV_RESULT}`.replace('{code}', documentCode);
    return this.http.get(url);
  }
}
