import { Injectable } from '@angular/core';
import { LegalDocumentTypeModel } from '../models/legal-document-type';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
    providedIn: 'root'
})
export class LegalDocService {
    mainApiUrl = environment.MAIN_API_URL;
    //auth
    token: string;
    userId: string;

    constructor(private http: HttpClient) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
        this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    }

    listLegalDocs(sortBy: string, sortOrder: string, searchKey: string, urlJoint: string) {
        const url = this.mainApiUrl.concat(Constant.LEGALDOC_LIST).concat(urlJoint)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    listPagingLegalDocs(page: number, sortBy: string, sortOrder: string, searchKey: string, urlJoint: string) {
        const url = this.mainApiUrl.concat(Constant.LEGALDOC_LIST_PAGING).concat(urlJoint)
            .replace("{page}", "" + page)
            .replace("{sortOrder}", sortOrder)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey)
        return this.http.get(url);
    }

    create(data: any) {
        const url = this.mainApiUrl.concat(Constant.LEGALDOC_CRUD).replace("/{id}", "");
        return this.http.post(url, data);
    }

    update(data: any) {
        const url = this.mainApiUrl.concat(Constant.LEGALDOC_CRUD).replace("{id}", data.id);
        return this.http.put(url, data);
    }

    read(id: string) {
        const url = this.mainApiUrl.concat(Constant.LEGALDOC_CRUD).replace("{id}", id);
        return this.http.get(url);
    }

    delete(id: string) {
        const url = this.mainApiUrl.concat(Constant.LEGALDOC_CRUD).replace("{id}", id);
        return this.http.delete(url);
    }

    objType_list_by_objClass(objClass: string) {
        const url = this.mainApiUrl.concat(Constant.OBJ_TYPE_OBJ_CLASS).replace("{objClass}", objClass);
        return this.http.get(url);
    }

    checkQueryParamFromApi(data) {
        var url = "";
        if (data.documentScope != '' && data.documentScope != undefined) {
            url = `&documentScope=${data.documentScope}`;
        }
        if (data.legalDocType != "") {
            url = url + `&legalDocTypeId=${data.legalDocType}`;
        }
        if (data.docFormType != "") {
            url = url + `&docFormTypeCode=${data.docFormType}`;
        }
        if (data.promulgateAgency != "") {
            url = url + `&promulgateAgencyId=${data.promulgateAgency}`;
        }
        if (data.admstrProcedSector != "") {
            url = url + `&admstrProcedSectorId=${data.admstrProcedSector}`;
        }
        return url
    }
}