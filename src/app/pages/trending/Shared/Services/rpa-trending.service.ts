import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CookieService } from 'ngx-cookie-service';


@Injectable({
    providedIn: 'root'
})
export class RpaTrendingService {
    apiUrl = environment.RPA_API_URL;
    token: string

    constructor(private http: HttpClient, private _cookieService: CookieService) {
        this.token = this._cookieService.get(CacheConst.USER_TOKEN)
    }

    getList(model: string, objclassCode: string) {
        const url = this.apiUrl.concat(Constant.PREDICTION).replace("{model}", model)
                                                        .replace("{objclassCode}", objclassCode)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
    
        return this.http.get(url, {headers: headers})
    }
    predict(data: any) {
        const url = this.apiUrl.concat(Constant.PREDICTION_CREATE)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
    
        return this.http.post(url, data, {headers: headers})
    }

}
