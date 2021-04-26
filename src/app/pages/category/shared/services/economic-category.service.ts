import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { LoginModel, UserDataModel, ResetPassModel } from '@shared/models/auth.model';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';


@Injectable({
    providedIn: 'root'
})
export class EconomicCategoryService {
    apiUrl = environment.MAIN_API_URL_LOCAL;

    constructor(private http: HttpClient, public routerService: Router, public toast: ToastrService, public translate: TranslateService) { }

    get_list(){
        this.http.get(this.apiUrl).subscribe(data => {
            return data
        })
    }

    create(id: string, id1: string, id2: string, id3: string, id4: string, id5: string, name: string){
        const reqObjectData = {
            "Id": id,
            "ID1": id1,
            "ID2": id1,
            "ID3": id1,
            "ID4": id1,
            "ID5": id1,
            "TenNganh": name
        }
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
        });
        this.http.post(this.apiUrl, reqObjectData, {headers: headers})
    }

    update(id: string, id1: string, id2: string, id3: string, id4: string, id5: string, name: string){
        const reqObjectData = {
            "Id": id,
            "ID1": id1,
            "ID2": id1,
            "ID3": id1,
            "ID4": id1,
            "ID5": id1,
            "TenNganh": name
        }
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
        });
        this.http.put(this.apiUrl, reqObjectData, {headers: headers})
    }

    delete(id: string){
        
    }
}
