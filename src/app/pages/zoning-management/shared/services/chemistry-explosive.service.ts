import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { ChemistryExplosiveModel } from '../models/chemistry-explosive.model';

@Injectable({
    providedIn: 'root'
})
export class ChemistryExplosiveService {
    sample: ChemistryExplosiveModel = {
        id: '',
        code: '',
        stageCode: '',
        attachedFile: '',
        isActive: '',
        numOfPlanning: '',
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
    elecEnergyId: string;
    apiUrl = environment.MAIN_API_URL;
    itpApiUrl = environment.ITP_API_URL;
    token: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie("token")
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        const url = this.itpApiUrl.concat(Constant.ITP_CHEMISTRY_EXPLOSIVE_LIST)
            .replace("{searchKey}", searchKey)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
        return this.http.get(url);
    }

    create(data: any) {
        const url = this.itpApiUrl + Constant.ITP_CHEMISTRY_EXPLOSIVE_CREATE;
        return this.http.post(url, data);
    }

    update(data: any) {
        const url = this.itpApiUrl.concat(Constant.ITP_CHEMISTRY_EXPLOSIVE_UPDATE).replace('{id}', data.id);
        return this.http.put(url, data);
    }

    delete(id: string) {
        const url = this.itpApiUrl.concat(Constant.ITP_CHEMISTRY_EXPLOSIVE_DELETE).replace('{id}', id)
        return this.http.delete(url)
    }

    getDetail(id: string) {
        const url = this.itpApiUrl.concat(Constant.ITP_CHEMISTRY_EXPLOSIVE_DETAIL).replace('{id}', id);
        return this.http.get(url);
    }
}
