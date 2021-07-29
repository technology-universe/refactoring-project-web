import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { PlanModel } from '../models/plan.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class PlanService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    // Dữ liệu mẫu
    plans : PlanModel[] = [];

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)

        // Tạo dữ liệu mẫu
        let plan1: PlanModel = new PlanModel();
        plan1.id = '1';
        plan1.name = 'Chỉ số công nghiệp 01/2021';

        let plan2: PlanModel = new PlanModel();
        plan2.id = '2';
        plan2.name = 'Kinh ngạch xuất khẩu - 6 tháng đầu năm';

        let plan3: PlanModel = new PlanModel();
        plan3.id = '3';
        plan3.name = 'Kinh ngạch nhập khẩu - 6 tháng đầu năm';

        let plan4: PlanModel = new PlanModel();
        plan4.id = '4';
        plan4.name = 'Tổng mức bán lẻ hàng hóa và dịch vụ 01/2021';

        this.plans.push(plan1);
        this.plans.push(plan2);
        this.plans.push(plan3);
        this.plans.push(plan4);
    }

    getList() {
        return this.plans;
    }

    getDetail(id: string) {
        return this.plans.filter(x => x.id == id)[0];
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        
    }

    create(data: any) {

    }

    update(data: PlanModel) {

    }

    delete(id: string) {

    }
}
