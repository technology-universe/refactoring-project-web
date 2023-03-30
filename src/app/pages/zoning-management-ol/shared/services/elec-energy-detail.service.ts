import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { Subject } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class ElecEnergyDetailService {
    sample = {
        id: '',
        objectId: '',
        code: '',
        name: '',
        districtCode: '',
        wardCode: '',
        address: '',
        power: '',
        typeOfStation: {
            id: '',
            createdAt: '',
            code: '',
            name: '',
            objClass: '',
        },
        typeOfEnergy: {
            id: '',
            createdAt: '',
            code: '',
            name: '',
            objClass: '',
        },
        electricityAndEnergyCode: '',
        createdAt: '',
        updatedAt: ''
    }

    planningId = "";
    districtCode: string = "";
    wardCode: string = "";
    distWard: any;
    districtWardCoord: any;
    detailId: string;
    detailFormGroup: any;
    typeElectricityEnergy: string
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    itpApiUrl = environment.ITP_API_URL;
    token: string;
    formGroup: any;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token");
    }

    getList(sortBy: string, sortOrder: string, searchKey: string, planningCode: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_ELECTRICITY_ENERGY_DET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
			.replace("{planningCode}", planningCode)
        return this.http.get(url, { headers: headers });
    }

    create(data: any, typeCode: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_ELECTRICITY_ENERGY_DET_CREATE).replace('{subClass}', typeCode)
        return this.http.post(url, data, { headers: headers });
    }

    update(data: any, typeCode: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_ELECTRICITY_ENERGY_DET_UPDATE).replace('{id}', data.id).replace('{subClass}', typeCode)
        return this.http.put(url, data, { headers: headers });
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_ELECTRICITY_ENERGY_DET_DELETE).replace('{id}', id)
        return this.http.delete(url, { headers: headers })
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_ELECTRICITY_ENERGY_DET_DETAIL).replace('{id}', id);
        return this.http.get(url, { headers: headers });
    }

    getDistrict() {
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

    getWard(districtCode: any) {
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

    getWardByProvice(proviceCode: any) {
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

    getElectricityEnergy() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_ELECTRICITY_ENERGY_LIST)
            .replace('{sortBy}', 'code')
            .replace('{sortOrder}', 'asc')
            .replace('{searchKey}', '')
        return this.http.get(url, { headers: headers });
    }

    getElectricityEnergyDetailType() {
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

    getElectricityEnergyDetailTypeByObjClass(type: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.catApiUrl.concat(Constant.OBJ_TYPE_OBJ_CLASS)
            .replace('{objClass}', type)
        return this.http.get(url, { headers: headers });
    }

    getObjType() {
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

    public onSelectDistrictWardSubject = new Subject<object>();
    onSelectDistricWardSubjectEvent = this.onSelectDistrictWardSubject.asObservable();

    onSelectDistrictWard(data: object) {
        this.onSelectDistrictWardSubject.next(data);
    }

    onSelectDistrictWardtest() {
        this.onSelectDistrictWardSubject.next();
    }

}
