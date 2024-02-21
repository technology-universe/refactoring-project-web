import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { InspectionConstant, InspectionConstantV2 } from '@core/constant/api-main/inspection.const';

@Injectable({
    providedIn: 'root'
  })
  export class TeamService {
    // systemApiUrl = environment.SYSTEM_API_URL;
    // mainApiUrl = environment.MAIN_API_URL;
    systemApiUrl = 'http://113.161.160.168:7444/doit-api-system/v1/';
    mainApiUrl = 'http://113.161.160.168:7444/doit-api-main/v1/';
  
    constructor(private http: HttpClient) { }
  
    getListPagingInspectionTeams(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string){
        const url = this.mainApiUrl.concat(InspectionConstant.LIST_PAGING_INSPECTION_TEAM)
                                              .replace("{page}", "" + page)
                                              .replace("{pageSize}", "" + pageSize)
                                              .replace("{sort}", sort)
                                              .replace("{sortBy}", sortBy)
                                              .replace("{searchKey}", searchKey).concat(extendUrl)    
        return this.http.get(url);
    }
    getListPagingInspectionTeamsV2(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_TEAM_V2)
                                              .replace("{page}", "" + page)
                                              .replace("{pageSize}", "" + pageSize)
                                              .replace("{sort}", sort)
                                              .replace("{sortBy}", sortBy)
                                              .replace("{searchKey}", searchKey).concat(extendUrl)    
        return this.http.get(url);
    }
    getAllInspectionTeamsV2(){
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_TEAM_V2)  
        return this.http.get(url);
    }

    createInspectionTeam(data: any){      
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }
    createInspectionTeamV2(data: any){      
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_TEAM_V2)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    readInspectionTeam(id: string){
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("{id}", id);    
        return this.http.get(url);
    }
    readInspectionTeamV2(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_TEAM_V2)
                                              .replace("{id}", id);    
        return this.http.get(url);
    }

    updateInspectionTeam(id: string, data: any){
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("{id}", id);    
        return this.http.put(url, data);
    }
    updateInspectionTeamV2(id: string, data: any){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_TEAM_V2)
                                              .replace("{id}", id);    
        return this.http.put(url, data);
    }

    deleteInspectionTeam(id: string){
        const url = this.mainApiUrl.concat(InspectionConstant.CRUD_INSPECTION_TEAM)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }
    deleteInspectionTeamV2(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_TEAM_V2)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }

    getPosition(objClassCode:string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_USER_TYPE).replace("{objClassCode}", objClassCode);
        return this.http.get(url);
    }

    getComboboxInspection(objclassCode:string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.INSPECTION_COMBOBOX).replace("{objclassCode}", objclassCode);
        return this.http.get(url)
    }

    exportDiary(inspectionTeamId: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.EXPORT_INSPECTION_DIARY).replace("{inspectionTeamId}", inspectionTeamId);
        return this.http.get(url, { responseType: 'blob' })
    }

    readInspectionTeamActivitySupervison(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_TEAM_ACTIVITY_SUPERVISION)
                    .replace("{id}", id);    
        return this.http.get(url);
    }

    getAllInspectionTeamActivitySupervison(inspectionTeamId: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_TEAM_ACTIVITY_SUPERVISION)
                            .replace("{inspectionTeamId}", "" + inspectionTeamId)
        return this.http.get(url);
    }

    getListPagingInspectionTeamActivitySupervison(inspectionTeamId: string, page: number, pageSize: number, sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_TEAM_ACTIVITY_SUPERVISION)
            .replace("{inspectionTeamId}", "" + inspectionTeamId)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    createInspectionTeamActivitySupervison(data: any){      
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_TEAM_ACTIVITY_SUPERVISION)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    updateInspectionTeamActivitySupervison(id: string, data: any){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_TEAM_ACTIVITY_SUPERVISION)
                                              .replace("{id}", id);    
        return this.http.put(url, data);
    }

    deleteInspectionTeamActivitySupervison(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_TEAM_ACTIVITY_SUPERVISION)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }

    exportInspectionTeamActivitySupervison(id: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.EXPORT_INSPECTION_ACTIVITY_SUPERVISION)
                                            .replace("{id}", id)
                                            .concat(extendUrl);
        return this.http.get(url, { responseType: 'blob' })
    }

    getAllInspectionTeamMemberDiaryGroupBySeqNum(inspectionTeamId: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_TEAM_MEMBER_DIARY_GROUPBY_SEQ_NUM)
                            .replace("{inspectionTeamId}", "" + inspectionTeamId)
        return this.http.get(url);
    }

    getListPagingInspectionTeamMemberDiaryGroupBySeqNum(inspectionTeamId: string, page: number, pageSize: number, sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_TEAM_MEMBER_DIARY_GROUPBY_SEQ_NUM)
            .replace("{inspectionTeamId}", "" + inspectionTeamId)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    getAllInspectionSupervisorDiaryGroupBySeqNum(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_SUPERVISOR_DIARY_GROUPBY_SEQ_NUM)
                            .replace("{id}", "" + id)
        return this.http.get(url);
    }

    getListPagingInspectionSupervisorDiaryGroupBySeqNum(id: string, page: number, pageSize: number, sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_SUPERVISOR_DIARY_GROUPBY_SEQ_NUM)
            .replace("{id}", "" + id)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }
    
    exportTeamMemberDiary(inspectionTeamId: string, seqNum: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.EXPORT_INSPECTION_TEAM_MEMBER_DIARY)
            .replace("{inspectionTeamId}", inspectionTeamId)
            .replace("{seqNum}", seqNum)

        return this.http.get(url, { responseType: 'blob' })
    }

    getAllDeadlineDiary(sort: string, sortBy:string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_TEAM_DEADLINE_DIARY)
            .replace("{sortOrder}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    getListPagingDeadlineDiary(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_TEAM_DEADLINE_DIARY)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    exportDeadlineDiary(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.EXPORT_INSPECTION_TEAM_DEADLINE_DIARY)
            .replace('{id}', id)
        return this.http.get(url, { responseType: 'blob' });
    }

    getListInspectionResult(sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_RESULT)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    getListPagingInspectionResult(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_RESULT)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    createInspectionResult(data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_RESULT)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    updateInspectionResult(id: string, data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_RESULT)
                                              .replace("{id}", id);    
        return this.http.put(url, data);

    }

    deleteInspectionResult(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_RESULT)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }

    readInspectionResult(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_RESULT)
                    .replace("{id}", id);    
        return this.http.get(url);
    }

    getListInspectionHandleViolation(sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_HANDLE_VIOLATION)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    getListPagingInspectionHandleViolation(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_HANDLE_VIOLATION)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    createInspectionHandleViolation(data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_HANDLE_VIOLATION)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    updateInspectionHandleViolation(id: string, data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_HANDLE_VIOLATION)
                                              .replace("{id}", id);    
        return this.http.put(url, data);

    }

    deleteInspectionHandleViolation(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_HANDLE_VIOLATION)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }

    readInspectionHandleViolation(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_HANDLE_VIOLATION)
                    .replace("{id}", id);    
        return this.http.get(url);
    }

    getListInspectionResultDoc(sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_RESULT_DOC)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    getListPagingInspectionResultDoc(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_RESULT_DOC)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    createInspectionResultDoc(data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_RESULT_DOC)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    createInspectionResultDocs(data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_RESULT_DOC)
                                              .replace("{id}", "list");    
        return this.http.post(url, data);
    }


    updateInspectionResultDoc(id: string, data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_RESULT_DOC)
                                              .replace("{id}", id);    
        return this.http.put(url, data);

    }

    deleteInspectionResultDoc(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_RESULT_DOC)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }

    readInspectionResultDoc(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_RESULT_DOC)
                    .replace("{id}", id);    
        return this.http.get(url);
    }

    getListInspectionCriminalSign(sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_CRIMINAL_SIGN)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    getListPagingInspectionCriminalSign(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_CRIMINAL_SIGN)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    createInspectionCriminalSign(data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_CRIMINAL_SIGN)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    updateInspectionCriminalSign(id: string, data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_CRIMINAL_SIGN)
                                              .replace("{id}", id);    
        return this.http.put(url, data);

    }

    deleteInspectionCriminalSign(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_CRIMINAL_SIGN)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }

    readInspectionCriminalSign(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_CRIMINAL_SIGN)
                    .replace("{id}", id);    
        return this.http.get(url);
    }

    exportInspectionCriminalSign(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_CRIMINAL_SIGN)
                                            .replace("{id}", "exportReport/")
                                            .concat(id)
        return this.http.get(url, { responseType: 'blob' })
    }

    getListInspectionDiscipline(sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_DISCIPLINE)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    getListPagingInspectionDiscipline(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_DISCIPLINE)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    createInspectionDiscipline(data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_DISCIPLINE)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    updateInspectionDiscipline(id: string, data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_DISCIPLINE)
                                              .replace("{id}", id);    
        return this.http.put(url, data);

    }

    deleteInspectionDiscipline(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_DISCIPLINE)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }

    readInspectionDiscipline(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_DISCIPLINE)
                    .replace("{id}", id);    
        return this.http.get(url);
    }


    getListInspActSupReport(sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_ACTIVITY_SUPERVISION_REPORT)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    getListPagingInspActSupReport(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_ACTIVITY_SUPERVISION_REPORT)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    createInspActSupReport(data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_ACTIVITY_SUPERVISION_REPORT)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    updateInspActSupReport(id: string, data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_ACTIVITY_SUPERVISION_REPORT)
                                              .replace("{id}", id);    
        return this.http.put(url, data);

    }

    deleteInspActSupReport(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_ACTIVITY_SUPERVISION_REPORT)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }

    readInspActSupReport(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_ACTIVITY_SUPERVISION_REPORT)
                    .replace("{id}", id);    
        return this.http.get(url);
    }

    exportInspActSupReport(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.EXPORT_INSPECTION_ACTIVITY_SUPERVISION_REPORT)
                                            .replace("{id}", id)
        return this.http.get(url, { responseType: 'blob' })
    }


    getListInspActSupResult(sort: string, sortBy: string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_INSPECTION_ACTIVITY_SUPERVISION_RESULT)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    getListPagingInspActSupResult(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, extendUrl: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.LIST_PAGING_INSPECTION_RESULT)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey).concat(extendUrl)
        return this.http.get(url);
    }

    createInspActSupResult(data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_ACTIVITY_SUPERVISION_RESULT)
                                              .replace("/{id}", "");    
        return this.http.post(url, data);
    }

    updateInspActSupResult(id: string, data: any) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_ACTIVITY_SUPERVISION_RESULT)
                                              .replace("{id}", id);    
        return this.http.put(url, data);

    }

    deleteInspActSupResult(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_ACTIVITY_SUPERVISION_RESULT)
                                              .replace("{id}", id);    
        return this.http.delete(url);
    }

    readInspActSupResult(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.CRUD_INSPECTION_ACTIVITY_SUPERVISION_RESULT)
                    .replace("{id}", id);    
        return this.http.get(url);
    }

    readInspActSupResultByActSupId(id: string){
        const url = this.mainApiUrl.concat(InspectionConstantV2.GET_BY_INSPECTION_ACTIVITY_SUPERVISION_RESULT)
                    .replace("{supervisionId}", id);    
        return this.http.get(url);
    }

    exportInspActSupResult(id: string) {
        const url = this.mainApiUrl.concat(InspectionConstantV2.EXPORT_INSPECTION_ACTIVITY_SUPERVISION_RESULT)
                                            .replace("{id}", id)
        return this.http.get(url, { responseType: 'blob' })
    }
}