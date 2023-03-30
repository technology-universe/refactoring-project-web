import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { Subject } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class ChemistryExplosiveDetailService {
    sample = {
        id: '',
        objectId: '',
        code: '',
        name: '',
        districtCode: '',
        wardCode: '',
        address: '',
        quantity: '',
        type: {
            id: '',
            createdAt: '',
            code: '',
            name: '',
            objClass: '',
        },
        chemistryAndExplosivesCode: '',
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
    typeElectricityEnergy: string
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
    itpApiUrl = environment.ITP_API_URL;
    token: string;
    formGroup: any;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token");
    }

    getList(sortBy: string, sortOrder: string, searchKey: string, planningCode: string, planningType: string) {
        const url = this.itpApiUrl.concat(Constant.ITP_CHEMISTRY_EXPLOSIVE_DET_LIST).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
			.replace("{planningCode}", planningCode)
			.replace("{planningType}", planningType)
        return this.http.get(url);
    }

    create(data: any) {
        const url = this.itpApiUrl + Constant.ITP_CHEMISTRY_EXPLOSIVE_DET_CREATE;
        return this.http.post(url, data);
    }

    update(data: any) {
        const url = this.itpApiUrl.concat(Constant.ITP_CHEMISTRY_EXPLOSIVE_DET_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }

    delete(id: string) {
        const url = this.itpApiUrl.concat(Constant.ITP_CHEMISTRY_EXPLOSIVE_DET_DELETE).replace('{id}', id)
        return this.http.delete(url)
    }

    getDetail(id: string) {
        const url = this.itpApiUrl.concat(Constant.ITP_CHEMISTRY_EXPLOSIVE_DET_DETAIL).replace('{id}', id);
        return this.http.get(url);
    }

    getDistrict() {
        const url = this.catApiUrl.concat(Constant.DISTRICT_OF).replace('{code}', environment.PROVINCE_CODE)
            .replace('{sortBy}', 'name')
            .replace('{sortOrder}', 'asc')
            .replace('{searchKey}', '')
        return this.http.get(url);
    }

    getWard(districtCode: any) {
        const url = this.catApiUrl.concat(Constant.WARD_OF).replace('{code}', districtCode)
            .replace('{sortBy}', 'name')
            .replace('{sortOrder}', 'asc')
            .replace('{searchKey}', '')
        return this.http.get(url);
    }

    getWardByProvice(proviceCode: any) {
        const url = this.catApiUrl.concat(Constant.WARD_BY).replace('{code}', proviceCode)
            .replace('{sortBy}', 'name')
            .replace('{sortOrder}', 'asc')
            .replace('{searchKey}', '')
        return this.http.get(url);
    }

    getElectricityEnergy() {
        const url = this.itpApiUrl.concat(Constant.ITP_CHEMISTRY_EXPLOSIVE_LIST)
            .replace('{sortBy}', 'code')
            .replace('{sortOrder}', 'asc')
            .replace('{searchKey}', '')
        return this.http.get(url);
    }

    getElectricityEnergyDetailType() {
        const url = this.mainApiUrl.concat(Constant.OBJ_TYPE_GET_LIST)
            .replace('{sortBy}', 'name')
            .replace('{sortOrder}', 'asc')
            .replace('{searchKey}', '')
        return this.http.get(url);
    }

    getElectricityEnergyDetailTypeByObjClass(type: string) {
        const url = this.catApiUrl.concat(Constant.OBJ_TYPE_OBJ_CLASS)
            .replace('{objClass}', type)
        return this.http.get(url);
    }

    getObjType() {
        const url = this.mainApiUrl.concat(Constant.OBJ_TYPE_GET_LIST)
            .replace('{sortBy}', 'name')
            .replace('{sortOrder}', 'asc')
            .replace('{searchKey}', '')
        return this.http.get(url);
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
