import { Injectable } from '@angular/core';
import { LegalDocumentTypeModel } from '../models/legal-document-type';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { LegalDocModel } from '../models/legal-doc.model';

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

    listLegalDocs(sortBy: string, sortOrder: string, searchKey: string, scope: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey)
            .replace("{scope}", scope)
        return this.http.get(url, { headers: headers });
    }

    listPagingLegalDocs(page: number, sortOrder: string, sortBy: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_LIST_PAGING)
            .replace("{page}", "" + page)
            .replace("{sort}", sortOrder)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey)
        return this.http.get(url, { headers: headers });
    }

    create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_CRUD).replace("/{id}", "");
        return this.http.post(url, data, { headers: headers });
    }

    update(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_CRUD).replace("{id}", data.id);
        return this.http.put(url, data, { headers: headers });
    }

    read(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_CRUD).replace("{id}", id);
        return this.http.get(url, { headers: headers });
    }

    delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_CRUD).replace("{id}", id);
        return this.http.delete(url, { headers: headers });
    }

    assign_list(legalDocId: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_ADMSTRPROCED_LIST).replace('{legalDocId}', legalDocId)
        return this.http.get(url, { headers: headers });
    }

    assign_create(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_ADMSTRPROCED_CRUD).replace('/{id}', "")
        return this.http.post(url, data, { headers: headers });
    }

    assign_update(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_ADMSTRPROCED_CRUD).replace('{id}', data.id)
        return this.http.put(url, data, { headers: headers });
    }

    assign_delete(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_ADMSTRPROCED_CRUD).replace("{id}", id);
        return this.http.delete(url, { headers: headers });
    }

    assign_deleteAll(legalDocId: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.LEGALDOC_ADMSTRPROCED_DELETE_LEGAL_DOC)
            .replace("legalDocId", legalDocId)
        return this.http.delete(url, { headers: headers });
    }

    objType_list_by_objClass(objClass: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(Constant.OBJ_TYPE_OBJ_CLASS).replace("{objClass}", objClass);
        return this.http.get(url, { headers: headers });
    }
}