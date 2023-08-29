import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { InspectionConstant } from '@core/constant/api-main/inspection.const';
import { Constant, Constant as ContantDepartment } from "@app/core/constant/api-main/Constant";

@Injectable({
    providedIn: 'root'
})
export class PlanService {
    systemApiUrl = environment.SYSTEM_API_URL;
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    itdApiUrl = environment.ITD_API_URL;

    constructor(private http: HttpClient) { }

    getListInspectionPlans(fieldsCode: string, year: string) {
        const url = this.itdApiUrl.concat(InspectionConstant.LIST_INSPECTION_PLAN)
            .replace("{fieldsCode}", fieldsCode)
            .replace("{year}", year);
        return this.http.get(url);
    }

    getListPagingInspectionPlans(page: number, pageSize: number, sort: string, sortBy: string, searchKey: string, year: string, extendUrl: string) {
        const url = this.itdApiUrl.concat(InspectionConstant.LIST_PAGING_INSPECTION_PLAN)
            .replace("{page}", "" + page)
            .replace("{pageSize}", "" + pageSize)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey)
            .replace("{year}", year).concat(extendUrl);
        return this.http.get(url);
    }

    createInspectionPlan(data: any) {
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    readInspectionPlan(id: string) {
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN)
            .replace("{id}", id);
        return this.http.get(url);
    }

    updateInspectionPlan(id: string, data: any) {
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deleteInspectionPlan(id: string) {
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    uploadFile(files, fileType) {
        const formData = new FormData();
        for (let file of files) {
            formData.append("Files", file);
        }
        formData.append("FileType", fileType);
        const url = this.systemApiUrl.concat(Constant.UPLOAD_DOC_FILE_OLD);
        return this.http.post(url, formData);
    }

    getListInspectionPlanDoc() {
        const url = this.itdApiUrl.concat(InspectionConstant.LIST_INSPECTION_PLAN_DOC);
        return this.http.get(url);
    }

    createInspectionPlanDoc(data) {
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN_DOC).replace('/{id}', '');
        return this.http.post(url, data);
    }

    updateInspectionPlanDoc(id, data) {
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN_DOC).replace('{id}', id);
        return this.http.put(url, data);
    }

    deleteInspectionPlanDoc(id) {
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN_DOC).replace('{id}', id);
        return this.http.delete(url);
    }

    getDocByInspectionPlanCode(inspectionPlanCode: string, fileType: string) {
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_PLAN_DOC_BY_CODE)
        .replace("{inspectionPlanCode}", inspectionPlanCode)
        .replace("{fileType}",fileType);
        return this.http.get(url);
    }

    getInspectionPlanById(id: string) {
        const url = this.itdApiUrl.concat(InspectionConstant.GET_INSPECTION_PLAN_DOC_BY_ID).replace("{id}", id);
        return this.http.get(url);
    }

    getDocByInspectionCode(inspectionCode: string) {
        const url = this.itdApiUrl.concat(InspectionConstant.CRUD_INSPECTION_DOC).replace("{inspectionCode}", inspectionCode);
        return this.http.get(url);
    }

    getFileInspectionBussiness(ids: string[]) {
        var url = this.itdApiUrl.concat(InspectionConstant.DOWNLOADFILE_INSPECTION)
        return this.http.post(url, ids, { responseType: 'blob' });
    }

    getScope() {
        const url = this.catApiUrl.concat(InspectionConstant.LIST_INSPECTION_SCOPE);
        return this.http.get(url);
    }

    importExcelPlan(data:any) {
        var url = this.itdApiUrl.concat(InspectionConstant.IMPORTEXCEL_INSPECTION_PLAN);                                            
        return this.http.post(url,data);
    }
    exportExcelPlan(year : string, objcode : string, targetcode:string) {
        var url = this.itdApiUrl.concat(InspectionConstant.EXPORTEXCEL_INSPECTION_PLAN)
                                                .replace("{foundedYear}", year)
                                                .replace("{fieldsCode}",objcode)
                                                .replace("{targetCode}",targetcode);
        return this.http.get(url, { responseType: 'blob' } );
    }
}

                                       