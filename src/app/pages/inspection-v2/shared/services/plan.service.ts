import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import {
  InspectionConstant,
  InspectionConstantV2,
} from '@core/constant/api-main/inspection.const';
import { Constant as ContantDepartment } from '@app/core/constant/api-main/Constant';

@Injectable({
  providedIn: 'root',
})
export class PlanService {
  // systemApiUrl = environment.SYSTEM_API_URL;
  // mainApiUrl = environment.MAIN_API_URL;
  systemApiUrl = 'http://113.161.160.168:7444/doit-api-system/v1/';
  mainApiUrl = 'http://113.161.160.168:7444/doit-api-main/v1/';

  constructor(private http: HttpClient) {}

  getListInspectionPlans(fieldsCode: string, year: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstant.LIST_INSPECTION_PLAN)
      .replace('{fieldsCode}', fieldsCode)
      .replace('{year}', year);
    return this.http.get(url);
  }

  getListPagingInspectionPlans(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    year: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstant.LIST_PAGING_INSPECTION_PLAN)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .replace('{year}', year)
      .concat(extendUrl);
    return this.http.get(url);
  }

  createInspectionPlan(data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstant.CRUD_INSPECTION_PLAN)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  readInspectionPlan(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstant.CRUD_INSPECTION_PLAN)
      .replace('{id}', id);
    return this.http.get(url);
  }

  updateInspectionPlan(id: string, data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstant.CRUD_INSPECTION_PLAN)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteInspectionPlan(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstant.CRUD_INSPECTION_PLAN)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  uploadFile(files, fileType) {
    const formData = new FormData();
    for (let file of files) {
      formData.append('Files', file);
    }
    formData.append('FileType', fileType);

    const url = this.systemApiUrl.concat(ContantDepartment.UPLOAD_DOC_FILE_OLD);
    return this.http.post(url, formData);
  }

  getListInspectionPlanDoc() {
    const url = this.mainApiUrl.concat(
      InspectionConstant.LIST_INSPECTION_PLAN_DOC
    );
    return this.http.get(url);
  }

  getDocByInspectionPlanCode(inspectionPlanCode: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstant.CRUD_INSPECTION_PLAN_DOC)
      .replace('{inspectionPlanCode}', inspectionPlanCode);
    return this.http.get(url);
  }

  getDocByInspectionCode(inspectionCode: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstant.CRUD_INSPECTION_DOC)
      .replace('{inspectionCode}', inspectionCode);
    return this.http.get(url);
  }

  getFileInspectionBussiness(ids: string[]) {
    var url = this.mainApiUrl.concat(
      InspectionConstant.DOWNLOADFILE_INSPECTION
    );
    return this.http.post(url, ids, { responseType: 'blob' });
  }

  getScope() {
    const url = this.mainApiUrl.concat(
      InspectionConstant.LIST_INSPECTION_SCOPE
    );
    return this.http.get(url);
  }

  exportExcelPlan() {
    var url = this.mainApiUrl.concat(
      InspectionConstant.EXPORTEXCEL_INSPECTION_PLAN
    );
    return this.http.get(url, { responseType: 'blob' });
  }

  //#region V2

  getListInspectionPlansV2(fieldsCode: string, year: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_INSPECTION_PLAN)
      .replace('{fieldsCode}', fieldsCode)
      .replace('{year}', year);
    return this.http.get(url);
  }

  getListPagingInspectionPlansV2(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    year: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_PAGING_INSPECTION_PLAN)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .replace('{year}', year)
      .concat(extendUrl);
    return this.http.get(url);
  }

  createInspectionPlanV2(data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_PLAN)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  readInspectionPlanV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_PLAN)
      .replace('{id}', id);
    return this.http.get(url);
  }

  updateInspectionPlanV2(id: string, data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_PLAN)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteInspectionPlanV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_PLAN)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  uploadFileV2(files, fileType) {
    const formData = new FormData();
    for (let file of files) {
      formData.append('Files', file);
    }
    formData.append('FileType', fileType);

    const url = this.systemApiUrl.concat(ContantDepartment.UPLOAD_DOC_FILE_OLD);
    return this.http.post(url, formData);
  }

  getListInspectionPlanDocV2() {
    const url = this.mainApiUrl.concat(
      InspectionConstantV2.LIST_INSPECTION_PLAN_DOC
    );
    return this.http.get(url);
  }

  getDocByInspectionPlanCodeV2(inspectionPlanCode: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_PLAN_DOC)
      .replace('{inspectionPlanCode}', inspectionPlanCode);
    return this.http.get(url);
  }

  getDocByInspectionCodeV2(inspectionCode: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_DOC)
      .replace('{inspectionCode}', inspectionCode);
    return this.http.get(url);
  }

  getFileInspectionBussinessV2(ids: string[]) {
    var url = this.mainApiUrl.concat(
      InspectionConstantV2.DOWNLOADFILE_INSPECTION
    );
    return this.http.post(url, ids, { responseType: 'blob' });
  }

  getScopeV2() {
    const url = this.mainApiUrl.concat(
      InspectionConstantV2.LIST_INSPECTION_SCOPE
    );
    return this.http.get(url);
  }

  exportExcelPlanV2(queryParams) {
    var url = this.mainApiUrl.concat(
      InspectionConstantV2.EXPORTEXCEL_INSPECTION_PLAN
    );

    if (queryParams) {
      const queryParamsString = Object.entries(queryParams).map(([k,v]) => `${k}=${v}`).join('&');
      url += '?' + queryParamsString;
    }

    return this.http.get(url, { responseType: 'blob' });
  }

  //#endregion

  //#region Inspection V2

  getListPagingInspectionV2(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_PAGING_INSPECTION)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(extendUrl);
    return this.http.get(url);
  }

  getDetailInspectionV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createInspectionV2(data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateInspectionV2(id: string, data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteInspectionV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region Inspection Specialization Object
  getListInspectionSpecializationObjectV2(
    sort: string,
    sortBy: string,
    searchKey: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_INSPECTION_SPECIALIZATION_OBJECT)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(extendUrl);
    return this.http.get(url);
  }
  getListPagingInspectionSpecializationObjectV2(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_PAGING_INSPECTION_SPECIALIZATION_OBJECT)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(extendUrl);
    return this.http.get(url);
  }
  getDetailInspectionSpecializationObjectV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_SPECIALIZATION_OBJECT)
      .replace('{id}', id);
    return this.http.get(url);
  }
  createInspectionSpecializationObjectV2(data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_SPECIALIZATION_OBJECT)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }
  updateInspectionSpecializationObjectV2(id: string, data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_SPECIALIZATION_OBJECT)
      .replace('{id}', id);
    return this.http.put(url, data);
  }
  deleteInspectionSpecializationObjectV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_SPECIALIZATION_OBJECT)
      .replace('{id}', id);
    return this.http.delete(url);
  }
  //#endregion
  
  //#region Inspection Administrative Object
  getListInspectionAdministrativeObjectV2(
    sort: string,
    sortBy: string,
    searchKey: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_INSPECTION_ADMINISTRATIVE_OBJECT)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(extendUrl);
    return this.http.get(url);
  }
  getListPagingInspectionAdministrativeObjectV2(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_PAGING_INSPECTION_ADMINISTRATIVE_OBJECT)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(extendUrl);
    return this.http.get(url);
  }
  getDetailInspectionAdministrativeObjectV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_ADMINISTRATIVE_OBJECT)
      .replace('{id}', id);
    return this.http.get(url);
  }
  createInspectionAdministrativeObjectV2(data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_ADMINISTRATIVE_OBJECT)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }
  updateInspectionAdministrativeObjectV2(id: string, data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_ADMINISTRATIVE_OBJECT)
      .replace('{id}', id);
    return this.http.put(url, data);
  }
  deleteInspectionAdministrativeObjectV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_ADMINISTRATIVE_OBJECT)
      .replace('{id}', id);
    return this.http.delete(url);
  }
  createInspectionSpecializationObjectObjClassV2(data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_SPECIALIZATION_OBJECT_OBJCLASS)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }
  deleteInspectionSpecializationObjectObjClassV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_SPECIALIZATION_OBJECT_OBJCLASS)
      .replace('{id}', id);
    return this.http.delete(url);
  }
  getListInspectionFieldV2(
    sort: string,
    sortBy: string,
    searchKey: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_INSPECTION_FIELD)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(extendUrl);
    return this.http.get(url);
  }
  getListPagingInspectionFieldV2(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_PAGING_INSPECTION_FIELD)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(extendUrl);
    return this.http.get(url);
  }
  getDetailInspectionFieldV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_FIELD)
      .replace('{id}', id);
    return this.http.get(url);
  }
  createInspectionFieldV2(data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_FIELD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }
  updateInspectionFieldV2(id: string, data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_FIELD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }
  deleteInspectionFieldV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_FIELD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#region Inspection Team Diary
  getListInspectionTeamDiaryV2(
    sort: string,
    sortBy: string,
    searchKey: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_INSPECTION_DIARY)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(extendUrl);
    return this.http.get(url);
  }
  getListPagingInspectionTeamDiaryV2(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_PAGING_INSPECTION_DIARY)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .concat(extendUrl);
    return this.http.get(url);
  }
  getDetailInspectionTeamDiaryV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_DIARY)
      .replace('{id}', id);
    return this.http.get(url);
  }
  createInspectionTeamDiaryV2(data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_DIARY)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }
  updateInspectionTeamDiaryV2(id: string, data: any) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_DIARY)
      .replace('{id}', id);
    return this.http.put(url, data);
  }
  deleteInspectionTeamDiaryV2(id: string) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.CRUD_INSPECTION_DIARY)
      .replace('{id}', id);
    return this.http.delete(url);
  }
  getListPagingInspectionTeamDiaryByTeamV2(
    page: number,
    pageSize: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    inspectionTeamId: string,
    extendUrl: string
  ) {
    const url = this.mainApiUrl
      .concat(InspectionConstantV2.LIST_PAGING_INSPECTION_DIARY_BY_TEAM)
      .replace('{page}', '' + page)
      .replace('{pageSize}', '' + pageSize)
      .replace('{sort}', sort)
      .replace('{sortBy}', sortBy)
      .replace('{searchKey}', searchKey)
      .replace('{inspectionTeamId}', inspectionTeamId)
      .concat(extendUrl);
    return this.http.get(url);
  }

  //#endregion

}
