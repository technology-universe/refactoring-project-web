import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';

@Injectable({
    providedIn: 'root'
})
export class SupermarketDetailService {
    sample = {
        code: '',
        name: '',
        districtCode: '',
        wardCode: '',
        address: '',
        area: '',
        kind: {
            id: '',
            createdAt: '',
            code: '',
            name: '',
            objClass: '',
        },
        type: {
            id: '',
            createdAt: '',
            code: '',
            name: '',
            objClass: '',
        },
        managementRoles: '',
        investor: '',
        note: '',
        superMarketCode: '',
        typeDetail: {
            id: '',
            createdAt: '',
            code: '',
            name: '',
            objClass: '',
        },
        id: '',
        objectId: '',
        createdAt: '',
        updatedAt: ''
    }

    planningId = "";
    districtCode: string = "";
    wardCode: string = "";
    distWard: any;
    districtWardCoord: any;
    detailId: string
    detailFormGroup: any
    typeSupermarket: string

    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    itpApiUrl = environment.ITP_API_URL;
    token: string

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token");  
    }

    getList(sortBy: string, sortOrder: string, searchKey: string, planningCode: string, planningType: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_SUPERMARKET_DET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
			.replace("{planningCode}", planningCode)
            .replace("{planningType}", planningType)
        return this.http.get(url, { headers: headers });
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl + Constant.ITP_SUPERMARKET_DET_CREATE;
        return this.http.post(url, data, { headers: headers });
    }

    update(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_SUPERMARKET_DET_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data, { headers: headers });
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_SUPERMARKET_DET_DELETE).replace('{id}', id)
        return this.http.delete(url, { headers: headers })
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_SUPERMARKET_DET_DETAIL).replace('{id}', id);
        return this.http.get(url, { headers: headers });
    }

    getDistrict(){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.catApiUrl.concat(Constant.DISTRICT_OF).replace('{code}', environment.PROVINCE_CODE)
                                                            .replace('{sortBy}', 'name')
                                                            .replace('{sortOrder}', 'asc')
                                                            .replace('{searchKey}', '')
        return this.http.get(url, { headers: headers });
    }

    getWard(districtCode: any){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.catApiUrl.concat(Constant.WARD_OF).replace('{code}', districtCode)
                                                            .replace('{sortBy}', 'name')
                                                            .replace('{sortOrder}', 'asc')
                                                            .replace('{searchKey}', '')
        return this.http.get(url, { headers: headers });
    }

    getWardByProvice(proviceCode: any){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.catApiUrl.concat(Constant.WARD_BY).replace('{code}', proviceCode)
                                                            .replace('{sortBy}', 'name')
                                                            .replace('{sortOrder}', 'asc')
                                                            .replace('{searchKey}', '')
        return this.http.get(url, { headers: headers });
    }

    getSuperMarket(){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_SUPERMARKET_LIST)
                                                            .replace('{sortBy}', 'code')
                                                            .replace('{sortOrder}', 'asc')
                                                            .replace('{searchKey}', '')
        return this.http.get(url, { headers: headers });
    }

    getSuperMarketDetailType(){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.OBJ_TYPE_GET_LIST)
                                                            .replace('{sortBy}', 'name')
                                                            .replace('{sortOrder}', 'asc')
                                                            .replace('{searchKey}', '')
        return this.http.get(url, { headers: headers });
    }

    getSuperMarketDetailTypeByObjClass(type: string){
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.catApiUrl.concat(Constant.OBJ_TYPE_OBJ_CLASS)
                                                            .replace('{objClass}', type)
        return this.http.get(url, { headers: headers });
    }
}
