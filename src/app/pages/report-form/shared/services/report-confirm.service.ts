import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { ConstantReport } from '@app/core/constant/api-report/Constant';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';

@Injectable({
    providedIn: 'root'
})
export class ReportConfirmService {
    systemApiUrl = environment.SYSTEM_API_URL;
    mainApiUrl = environment.MAIN_API_URL;
    reportConfirmAPI = environment.ITD_API_URL;

    constructor(
        private http: HttpClient,
        public translate: TranslateService
    ) { } 

    getReportConfirmByStatusCode(code: string,subCode: string, searchKey:string, page:number, statusCode:number) {
        const url = this.reportConfirmAPI.concat(LayerConstant.ENTERPRISE_POST_GET_LIST_BY_CODE_STATUSCODE_PAGING)
        .replace('{extraCode}',code)
        .replace('/{extraSubCode}',subCode == null || !subCode ? '' : "/" + subCode)
        .replace('{sortBy}', 'createdAt')
        .replace('{page}', page.toString())
        .replace('{searchKey}', searchKey)
        .replace('{statusCode}', statusCode.toString())
        return this.http.get(url);
    }
    getReportConfirmByCensorStatusCode(code: string,subCode: string, searchKey:string, page:number, censorshipStatusCode:number) {
        const url = this.reportConfirmAPI.concat(LayerConstant.ENTERPRISE_POST_GET_LIST_BY_CODE_CENSORSHIPSTATUSCODE_PAGING)
        .replace('{extraCode}',code)
        .replace('/{extraSubCode}',subCode == null || !subCode ? '' : "/" + subCode)
        .replace('{sortBy}', 'createdAt')
        .replace('{sort}', 'asc')
        .replace('{page}', page.toString())
        .replace('{searchKey}', searchKey)
        .replace('{censorshipStatusCode}', censorshipStatusCode.toString())
        return this.http.get(url);
    }
    getReportConfirmById(id: string,code: string,subCode: string) {
        const url = this.reportConfirmAPI.concat(LayerConstant.ENTERPRISE_POST_GET_LIST_BY_ID)
        .replace('{extraCode}',code)
        .replace('/{extraSubCode}',subCode == null || !subCode ? '' : "/" + subCode)
        .replace('{id}',id)
        return this.http.get(url);
    }
    updateReportConfirm(id:string, code: string, subCode: string, data:any) {
        const url = this.reportConfirmAPI.concat(LayerConstant.ENTERPRISE_POST_UPDATE_BY_ID)
        .replace('{id}',id)
        .replace('{extraCode}',code)
        .replace('/{extraSubCode}',subCode == null || !subCode ? '' : "/"+ subCode)
        .replace('{id}',data.id)
        return this.http.put(url,data);
    }
    updateListStatusReportConfirm(code: string, subCode: string, data:any) {
        const url = this.reportConfirmAPI.concat(LayerConstant.ENTERPRISE_POST_UPDATE_LIST_STATUS)
        .replace('{extraCode}',code)
        .replace('/{extraSubCode}',subCode == null || !subCode ? '' : "/"+ subCode)
        return this.http.put(url,data);
    }
    deleteReportConfirm(code: string, subCode: string, data:any) {
        const url = this.reportConfirmAPI.concat(LayerConstant.ENTERPRISE_POST_UPDATE_LIST_STATUS)
        .replace('{extraCode}',code)
        .replace('/{extraSubCode}',subCode == null || !subCode ? '' : "/"+ subCode)
        return this.http.put(url,data);
    }
}
