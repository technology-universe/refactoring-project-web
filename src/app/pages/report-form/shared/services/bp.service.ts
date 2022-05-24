import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BusiProcConstant } from '@core/constant/api-main/BusiProcConstant';
import { CacheAll } from '@core/lib/cache';
import { ActionProcessModel, ActionProcStepModel, AdmstrProcedCriteriaModel, CriteriaModel, UpdateProcessModel } from '../models/bp.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class BPService {
  mainApiUrl = environment.MAIN_API_URL;

  constructor(private http: HttpClient) { }

  //#region Lĩnh vực
  listAdmstrProcedSectors(searchKey: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_ADMSTR_PROCED_SECTOR).replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  listPagingAdmstrProcedSectors(page: number, sort: string, sortBy:string, searchKey: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_ADMSTR_PROCED_SECTOR)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);

    return this.http.get(url);
  }

  createAdmstrProcedSector(data: any){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_SECTOR).replace("/{id}","");
    return this.http.post(url, data);
  }

  readAdmstrProcedSector(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_SECTOR).replace("{id}", id);
    return this.http.get(url);
  }

  updateAdmstrProcedSector(id: string, data: any){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_SECTOR).replace("{id}", id);
    return this.http.put(url, data);
  }
  //#endregion

  //#region Thủ tục hành chính
  listAdmstrProceds(searchKey: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_ADMSTR_PROCED).replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  listAdmstrProcedsByAdmstrProcedSectorId(admstrProcedSectorId: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_ADMSTR_PROCED_BY_ADMSTR_PROCED_SECTOR_ID).replace("{admstrProcedSectorId}", admstrProcedSectorId);
    return this.http.get(url);
  }

  listPagingAdmstrProceds(admstrProcedSectorId: string, page: number, sort: string, sortBy:string, searchKey: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_ADMSTR_PROCED)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }


  listPagingESRReportTemplate(page: number, sort: string, sortBy:string, searchKey: string, urlExtend: string = ""){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_ESRReportTemplate)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey).concat(urlExtend);
    return this.http.get(url);
  }
  // listPagingAdmstrDocs(admstrDocId: string, page: number, sort: string, sortBy:string, searchKey: string){
  //   const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_DOCUMENT)
  //                               .replace("{page}", "" + page)
  //                               .replace("{sort}", sort)
  //                               .replace("{sortBy}", sortBy)
  //                               .replace("{searchKey}", searchKey);
  //   return this.http.get(url);
  // }

  createAdmstrProced(data: any){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED).replace("/{id}","");
    return this.http.post(url, data);
  }

  readAdmstrProced(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED).replace("{id}", id);
    return this.http.get(url);
  }

  updateAdmstrProced(id: string, data: UpdateProcessModel){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED).replace("{id}", id);
    return this.http.put(url, data);
  }
  //#endregion

  //#region Quy trình nghiệp vụ
  listProcs(admstrProcedSectorId: string, admstrProcedId: string, searchKey: string){
    let url = this.mainApiUrl.concat(BusiProcConstant.LIST_PROC).replace("{searchKey}", searchKey);

    if (admstrProcedSectorId) url = url.replace("{admstrProcedSectorId}", admstrProcedSectorId)
    else url = url.replace("&admstrProcedSectorId={admstrProcedSectorId}", "");

    if (admstrProcedId) url = url.replace("{admstrProcedId}", admstrProcedId)
    else url = url.replace("&admstrProcedId={admstrProcedId}", "");

    return this.http.get(url);
  }

  listPagingProcs(page: number, sort: string, sortBy:string, searchKey: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_PROC)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  createProc(data: ActionProcessModel){

    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC).replace("/{id}","");
    return this.http.post(url, data);
  }

  readProc(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC).replace("{id}", id);
    return this.http.get(url);
  }

  updateProc(id: string, data: ActionProcessModel){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteProc(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC).replace("{id}", id);
    return this.http.delete(url);
  }
  //#endregion

  //#region Bước tổng hợp + Liên kết bước trong quy trình nghiệp vụ
  listProcSteps(admstrProcedSectorId: string, admstrProcedId: string, searchKey: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PROC_STEP)
                              .replace("{admstrProcedSectorId}", admstrProcedSectorId)
                              .replace("{admstrProcedId}", admstrProcedId)
                              .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  listPagingProcSteps(admstrProcedSectorId: string, admstrProcedId: string, page: number, sort: string, sortBy:string, searchKey: string){
    let url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_PROC_STEP)
                                .replace("{admstrProcedSectorId}", admstrProcedSectorId)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    if (admstrProcedId) url = url.replace("{admstrProcedId}", admstrProcedId);
    else url = url.replace("&admstrProcedId={admstrProcedId}", "");

    return this.http.get(url);
  }

  createProcStep(data: ActionProcStepModel){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP).replace("/{id}","");
    return this.http.post(url, data);
  }

  readProcStep(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP).replace("{id}", id);
    return this.http.get(url);
  }

  updateProcStep(id: string, data: ActionProcStepModel){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteProcStep(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP).replace("{id}", id);
    return this.http.delete(url);
  }


  getProcStepLinkByID(idAdmstrProced: string, admstrProcedSectorId: string) {
    const url = `${this.mainApiUrl}${BusiProcConstant.GET_PROC_STEP_LINK_BY_ID}`
      .replace("{admstrProcedId}", idAdmstrProced)
      .replace("{admstrProcedSectorId}", admstrProcedSectorId);
    return this.http.get(url);
  }
  //#endregion

  //#region Bước cơ bản trong quy trình nghiệp vụ
  listBaseSteps(searchKey: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_BASE_STEP).replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  listPagingBaseSteps(page: number, sort: string, sortBy:string, searchKey: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_BASE_STEP)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url);
  }

  createBaseStep(data: any){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_BASE_STEP).replace("/{id}","");
    return this.http.post(url, data);
  }

  readBaseStep(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_BASE_STEP).replace("{id}", id);
    return this.http.get(url);
  }

  updateBaseStep(id: string, data: any){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_BASE_STEP).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteBaseStep(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_BASE_STEP).replace("{id}", id);
    return this.http.delete(url);
  }
  //#endregion

  //#region Tiêu chí thẩm định
  listCriterias(sortBy: string, sortOrder: string, searchKey: string, procedSectorId: string, parentId: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_CRITERIA)
      .replace("{sortBy}", sortBy)
      .replace("{sortOrder}", sortOrder)
      .replace("{searchKey}", searchKey)
      .replace("{admstrProcedSectorId}", procedSectorId)
      .replace("{parentId}", parentId)

    return this.http.get(url);
  }

  listPagingCriterias(page: number, sort: string, sortBy: string, searchKey: string, procedSector: string, parentId: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_CRITERIA)
      .replace("{page}", "" + page)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{admstrProcedSectorId}", procedSector)
      .replace("{parentId}", parentId);

    return this.http.get(url);
  }

  createCriteria(data: CriteriaModel){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_CRITERIA).replace("/{id}","");
    return this.http.post(url, data);
  }

  readCriteria(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_CRITERIA).replace("{id}", id);
    return this.http.get(url);
  }

  updateCriteria(id: string, data: CriteriaModel){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_CRITERIA).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteCriteria(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_CRITERIA).replace("{id}", id);
    return this.http.delete(url);
  }

  //#endregion

  //#region Tiêu chí thẩm định của thủ tục hành chính
  listAdmstrProcedCriterias(sortBy: string, sortOrder: string,searchKey: string, admstrProcedId: string, criteriaId: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_ADMSTR_PROCED_CRITERIA)
      .replace("{sortBy}", sortBy)
      .replace("{sortOrder}", sortOrder)
      .replace("{searchKey}", searchKey)
      .replace("{admstrProcedId}", admstrProcedId)
      .replace("{criteriaId}", criteriaId)

    return this.http.get(url);
  }

  listPagingAdmstrProcedCriterias(page: number, sort: string, sortBy: string, searchKey: string, admstrProcedId: string, criteriaId: string) {
    const url = this.mainApiUrl.concat(BusiProcConstant.LIST_PAGING_ADMSTR_PROCED_CRITERIA)
      .replace("{page}", "" + page)
      .replace("{sort}", sort)
      .replace("{sortBy}", sortBy)
      .replace("{searchKey}", searchKey)
      .replace("{admstrProcedId}", admstrProcedId)
      .replace("{criteriaId}", criteriaId);

    return this.http.get(url);
  }

  createAdmstrProcedCriteria(data: AdmstrProcedCriteriaModel){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_CRITERIA).replace("/{id}","");
    return this.http.post(url, data);
  }

  readAdmstrProcedCriteria(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_CRITERIA).replace("{id}", id);
    return this.http.get(url);
  }

  updateAdmstrProcedCriteria(id: string, data: AdmstrProcedCriteriaModel){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_CRITERIA).replace("{id}", id);
    return this.http.put(url, data);
  }

  deleteAdmstrProcedCriteria(id: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_CRITERIA).replace("{id}", id);
    return this.http.delete(url);
  }
  //#endregion

  readObjType(objClass: string){
    const url = this.mainApiUrl.concat(BusiProcConstant.OBJTYPE_BY_OBJCLASS).replace("{objClass}", objClass);
    return this.http.get(url);
  }
}
