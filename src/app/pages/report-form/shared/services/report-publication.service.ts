import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { TranslateService } from '@ngx-translate/core';
import { ConstantReport } from '@app/core/constant/api-report/Constant';

@Injectable({
    providedIn: 'root'
})
export class ReportPublicationService {
    systemApiUrl = environment.SYSTEM_API_URL;
    mainApiUrl = environment.MAIN_API_URL;
    reportAPI = environment.REPORT_API_URL;

    constructor(
        private http: HttpClient,
        public translate: TranslateService
    ) { }

    

    getReportAssignment(reportTemplateCode: string) {
        const url = this.mainApiUrl.concat(ConstantReport.ESR_GET_REPORT_ASSIGNMENT)
            .replace("{reportTemplateCode}", reportTemplateCode)

        return this.http.get(url);
    }


    importEnterpriseEmailExcel(name: string, file: any) {
        const url = this.mainApiUrl.concat(ConstantReport.ESR_IMPORT_EXCEL_REPORT_ASSIGNMENT);
        const formData = new FormData();
        formData.append("Name", name);
        formData.append("File", file);

        return this.http.post(url, formData);
    }

    updateEnterpriseReportAssignment(id: string, data: any) {
        const url = this.mainApiUrl.concat(ConstantReport.ESR_CRUD_REPORT_ASSIGNMENT)
            .replace("{id}", id);

        return this.http.put(url, data);
    }

    createMultiEnterprisePublic(data) {
        const url = this.mainApiUrl.concat(ConstantReport.ESR_CREAD_MULTI_REPORT_ASSIGNMENT)
        return this.http.post(url, data);
    }
}
