import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Constant } from '../../constant/api-main/Constant';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { catchError } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class BaseApiService {
    constructor(private http: HttpClient) {
    }

    private handleError(error: any): Observable<never> {
        // Centralized error handling
        console.error('Error:', error);
        return throwError(() => new Error(error));
      }

    getList(baseUrl: string, objClassCode: string, sortBy: string = 'id', sortOrder: string = 'asc', searchKey: string = '', extendUrl: string = '') {
        const url = baseUrl.concat(Constant.BASE_GET_LIST).replace("{objClassCode}", objClassCode).replace("{sortBy}", sortBy).replace("{sortOrder}", sortOrder).replace("{searchKey}", searchKey);
        return this.http.get(url + extendUrl).pipe(catchError(this.handleError));
    }

    getListPaging(baseUrl: string, objClassCode: string, pageIndex: number = 1, pageSize: number = 5, sortBy: string = 'id', sortOrder: string = 'asc', searchKey: string = '', extendUrl: string = '') {
        const url = baseUrl.concat(Constant.BASE_GET_LIST_PAGING).replace("{objClassCode}", objClassCode).replace("{pageIndex}", pageIndex.toString()).replace("{pageSize}", pageSize.toString()).replace("{sortBy}", sortBy).replace("{sortOrder}", sortOrder).replace("{searchKey}", searchKey);
        return this.http.get(url + extendUrl).pipe(catchError(this.handleError));
    }

    getDetail(baseUrl: string, objClassCode: string, id: string) {
        const url = baseUrl.concat(Constant.BASE_GET_BY_ID).replace("{objClassCode}", objClassCode).replace('{id}', id);
        return this.http.get(url).pipe(catchError(this.handleError));
    }

    getByParentId(baseUrl: string, objClassCode: string, parentId: string) {
        const url = baseUrl.concat(Constant.BASE_GET_BY_PARENTID).replace("{objClassCode}", objClassCode).replace('{parentId}', parentId);
        return this.http.get(url).pipe(catchError(this.handleError));
    }

    create(baseUrl: string, objClassCode: string, data: any) {
        const url = baseUrl.concat(Constant.BASE_CREATE).replace("{objClassCode}", objClassCode);
        return this.http.post(url, data).pipe(catchError(this.handleError));
    }

    update(baseUrl: string, objClassCode: string, id: string, data: any) {
        const url = baseUrl.concat(Constant.BASE_UPDATE).replace("{objClassCode}", objClassCode).replace('{id}', id);
        return this.http.put(url, data).pipe(catchError(this.handleError));
    }

    updateMultiple(baseUrl: string, objClassCode: string, data: any) {
        const url = baseUrl.concat(Constant.BASE_CREATE).replace("{objClassCode}", objClassCode);
        return this.http.put(url, data).pipe(catchError(this.handleError));
    }

    delete(baseUrl: string, objClassCode: string, id: string) {
        const url = baseUrl.concat(Constant.BASE_DELETE).replace("{objClassCode}", objClassCode).replace('{id}', id);
        return this.http.delete(url).pipe(catchError(this.handleError));
    }

    deleteMultiple(baseUrl: string, objClassCode: string, ids: string[], extendUrl: string = '') {
        const url = baseUrl.concat(Constant.BASE_CREATE).replace("{objClassCode}", objClassCode);
        return this.http.request('DELETE', url + extendUrl, { body: ids }).pipe(catchError(this.handleError));
    }

    exportExcel(baseUrl: string, objClassCode: string, sortBy: string = 'id', sortOrder: string = 'asc', searchKey: string = '', extendUrl: string = '') {
        const url = baseUrl.concat(Constant.BASE_EXPORT_EXCEL).replace("{objClassCode}", objClassCode).replace("{sortBy}", sortBy).replace("{sortOrder}", sortOrder).replace("{searchKey}", searchKey);
        return this.http.get(url + extendUrl, { responseType: 'blob' }).pipe(catchError(this.handleError));
    }

    private buildFormData(files: File[], fileTypeCode: string, objId?: string, nameAlias?: string): FormData {
        const formData = new FormData();
        files.forEach(file => formData.append('Files', file));
        formData.append('FileType', fileTypeCode);
        if (objId && objId != '') formData.append('ObjId', objId);
        if (nameAlias && nameAlias != '') formData.append('NameAlias', nameAlias);
        return formData;
    }

    uploadFile(files: File[], fileTypeCode: string, objId?: string, nameAlias?: string): Observable<ApiReturnModel> {
        return this.http.post<ApiReturnModel>(`${environment.SYSTEM_API_URL}${Constant.UPLOAD_NEW}`,
            this.buildFormData(files, fileTypeCode, objId, nameAlias)).pipe(catchError(this.handleError));
    }

    downloadFile(baseUrl: string, params?: HttpParams) {
        return this.http.get(baseUrl, { params, responseType: 'blob' }).pipe(catchError(this.handleError));
    }
}
