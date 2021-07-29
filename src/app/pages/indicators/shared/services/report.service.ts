import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { ReportModel } from '../models/report.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    // Dữ liệu mẫu
    reports : ReportModel[] = [];

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)

        // Tạo dữ liệu mẫu
        let report1: ReportModel = new ReportModel();
        report1.id = '1';
        report1.name = 'Báo cáo chỉ số công nghiệp';
        this.reports.push(report1);

        let report2: ReportModel = new ReportModel();
        report2.id = '2';
        report2.name = 'Báo cáo kim ngạch xuất nhập khẩu';
        this.reports.push(report2);

        let report3: ReportModel = new ReportModel();
        report3.id = '3';
        report3.name = 'Tổng mức bán lẻ hàng hóa và doanh thu dịch vụ';
        this.reports.push(report3);
    }

    getList() {
        return this.reports;
    }

    getDetail(id: string) {
        return this.reports.filter(x => x.id == id)[0];
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        
    }

    create(data: any) {

    }

    update(data: ReportModel) {

    }

    delete(id: string) {

    }
}
