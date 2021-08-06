import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { TimeModel } from '../models/time.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class TimeService {
    apiUrl = environment.MAIN_API_URL;
    token: string

    // Dữ liệu mẫu
    times : TimeModel[] = [];

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN)

        // Tạo dữ liệu mẫu
        let time1: TimeModel = new TimeModel();
        time1.id = '1';
        time1.name = 'Tháng 01/2021';
        time1.startDate = new Date('2021-01-01');
        time1.endDate = new Date('2021-01-31');
        this.times.push(time1);

        let time3: TimeModel = new TimeModel();
        time3.id = '3';
        time3.name = 'Tháng 03/2021';
        this.times.push(time3);

        let time4: TimeModel = new TimeModel();
        time4.id = '4';
        time4.name = 'Tháng 04/2021';
        this.times.push(time4);

        let time5: TimeModel = new TimeModel();
        time5.id = '5';
        time5.name = 'Tháng 05/2021';
        this.times.push(time5);

        let time6: TimeModel = new TimeModel();
        time6.id = '6';
        time6.name = 'Tháng 06/2021';
        this.times.push(time6);

        let timeDauNam: TimeModel = new TimeModel();
        timeDauNam.id = '7';
        timeDauNam.name = '6 tháng đầu năm 2021';
        this.times.push(timeDauNam);
    }

    getList() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.apiUrl.concat(Constant.INDICATOR_TIME_LIST)
        return this.http.get(url, { headers: headers });
    }

    getDetail(id: string) {
        return this.times.filter(x => x.id == id)[0];
    }

    search(sortBy: string, sortOrder: string, searchKey: string) {
        
    }

    create(data: any) {

    }

    update(data: TimeModel) {

    }

    delete(id: string) {

    }
}
