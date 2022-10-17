import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { MarketModel } from '../models/market.model';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class LayerFormService {
    sample: MarketModel = {
        id: '',
        code: '',
        stageCode: '',
        attachedFile: '',
        numOfEtlMark: '',
        numOfDslMark: '',
        numOfUpgMark: '',
        numOfMarkCanPln: '',
        totalMarkPln: '',
        requiredArea: '',
        costPlanning: '',
        isActive: '',
        stage: {
            id: '',
            code: '',
            name: '',
            createdAt: '',
            fromDate: '',
            toDate: '',
        },
        createdAt: '',
        updatedAt: '',
    }
    marketId: string
    apiUrl = environment.MAIN_API_URL;
    itpApiUrl = environment.ITP_API_URL;
    token: string;
    childClickedEvent = new BehaviorSubject<any>({
        layerCode: '',
        planningId: '',
        planningType: '',
        planningCode: '',
        isCall: false
    });
    parentClickedEvent = new BehaviorSubject<any>({
        districtWardCoord: [],
        distWard: {},
        districtCode: '',
        wardCode: '',
        isCall: false
    });

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
    }

    getList(sortBy: string, sortOrder: string, searchKey: string, layerCode?: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_LAYER_FORM_LIST).replace("{layer_code}", layerCode).replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder);
        return this.http.get(url, { headers: headers });
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl + Constant.ITP_MARKET_CREATE;
        return this.http.post(url, data, { headers: headers });
    }

    update(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_MARKET_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data, { headers: headers });
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_MARKET_DELETE).replace('{id}', id)
        return this.http.delete(url, { headers: headers })
    }

    getDetail(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.itpApiUrl.concat(Constant.ITP_MARKET_DETAIL).replace('{id}', id);
        return this.http.get(url, { headers: headers });
    }

    emitChildEvent(data: any) {
        this.childClickedEvent.next(data)
    }

    childEventListner() {
        return this.childClickedEvent.asObservable();
    }

    emitParentEvent(data: any) {
        this.parentClickedEvent.next(data)
    }

    parentEventListner() {
        return this.parentClickedEvent.asObservable();
    }

}
