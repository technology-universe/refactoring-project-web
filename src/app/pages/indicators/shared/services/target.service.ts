import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { TargetModel } from '../models/target.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class TargetService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    // Dữ liệu mẫu
    targets : TargetModel[] = [];

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)

        // Tạo dữ liệu mẫu
        let target1: TargetModel = new TargetModel();
        target1.id = '1';
        target1.name = 'Toàn nghành công nghiệp';
        target1.reportId = '1';
        this.targets.push(target1);

        let target2: TargetModel = new TargetModel();
        target2.id = '2';
        target2.name = 'Khai khoáng';
        target2.reportId = '1';
        target2.parentId = '1';
        this.targets.push(target2);

        let target3: TargetModel = new TargetModel();
        target3.id = '3';
        target3.name = 'Công nghiệp chết biến chế tạo';
        target3.reportId = '1';
        target3.parentId = '1';
        this.targets.push(target3);

        let target4: TargetModel = new TargetModel();
        target4.id = '4';
        target4.name = 'Sản xuất và phân phối điện, khí đốt, nước nóng, hơi nước và điều hòa không khí';
        target4.reportId = '1';
        target4.parentId = '1';
        this.targets.push(target4);

        let target5: TargetModel = new TargetModel();
        target5.id = '5';
        target5.name = 'Cung cấp nước, hoạt động quản lý và xử lý rác thải, nước thải';
        target5.reportId = '1';
        target5.parentId = '1';
        this.targets.push(target5);




        let target6: TargetModel = new TargetModel();
        target6.id = '6';
        target6.name = 'Xuất khẩu';
        target6.reportId = '2';
        this.targets.push(target6);
        
        let target7: TargetModel = new TargetModel();
        target7.id = '7';
        target7.name = 'Cà phê';
        target7.reportId = '2';
        target7.parentId = '6'
        this.targets.push(target7);

        let target8: TargetModel = new TargetModel();
        target8.id = '8';
        target8.name = 'Sản phẩm hoá chất';
        target8.reportId = '2';
        target8.parentId = '6'
        this.targets.push(target8);

        let target9: TargetModel = new TargetModel();
        target9.id = '9';
        target9.name = 'Chất dẻo nguyên liệu';
        target9.reportId = '2';
        target9.parentId = '6'
        this.targets.push(target9);




        let target10: TargetModel = new TargetModel();
        target10.id = '10';
        target10.name = 'Tổng mức bán lẻ hàng hóa và doanh thu dịch vụ';
        target10.reportId = '3';
        this.targets.push(target10);

        let target11: TargetModel = new TargetModel();
        target11.id = '11';
        target11.name = 'Bán lẻ hàng hóa';
        target11.reportId = '3';
        target11.parentId = '10';
        this.targets.push(target11);

        let target12: TargetModel = new TargetModel();
        target12.id = '12';
        target12.name = 'Lưu trú, ăn uống';
        target12.reportId = '3';
        target12.parentId = '10';
        this.targets.push(target12);

        let target13: TargetModel = new TargetModel();
        target13.id = '12';
        target13.name = 'Du lịch';
        target13.reportId = '3';
        target13.parentId = '10';
        this.targets.push(target13);
    }
    
    getList() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_LIST)
        return this.http.get(url, { headers: headers });
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_DETAIL).replace('{id}', id);
          return this.http.get(url, {headers: headers});
    }

    getByParentId(parentId: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_PARENTID).replace('{id}', parentId);
        return this.http.get(url, {headers: headers});
    }

    getByReportId(reportId: string){
        return this.targets.filter(x => x.reportId == reportId);
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.apiUrl.concat(Constant.DEPARTMENT_SEARCH).replace("{sortBy}", sortBy)
                                                        .replace("{sortOrder}", sortOrder)
                                                        .replace("{searchKey}", searchKey)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
    
        return this.http.get(url, {headers: headers})
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
      
          const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_CREATE);
          return this.http.post(url, data, {headers: headers});  
    }

    update(data: TargetModel) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
          });
          
          const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_UPDATE).replace('{id}', data.id);
          return this.http.put(url, data, {headers: headers});
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token 
        });
  
        const url = this.apiUrl.concat(Constant.INDICATOR_TARGET_DELETE).replace('{id}', id)
        return this.http.delete(url, {headers: headers})
    }
}
