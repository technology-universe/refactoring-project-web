import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Router, UrlSerializer } from "@angular/router";
import { Constant } from "@app/core/constant/api-main/Constant";
import { environment } from "@env/environment";

@Injectable({
    providedIn: "root",
})
export class ViolationService {
    pbApiUrl = environment.PB_API_URL;

    constructor(
        private http: HttpClient,
        private _router: Router,
        private _urlSerializer: UrlSerializer
    ) {}

    //#region AdmstrViolationPB

    getListPagingAdmstrViolationPB(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_LIST_PAGING)
            .replace("{pageIndex}", pageIndex?.toString())
            .replace("{pageSize}", pageSize?.toString())
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getListAdmstrViolationPB(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getAdmstrViolationPB(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_CRUD)
            .replace("{id}", id);
        return this.http.get(url);
    }

    createAdmstrViolationPB(data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updateAdmstrViolationPB(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deleteAdmstrViolationPB(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion
    //#region AdmstrViolationPBProcStep

    getListPagingAdmstrViolationPBProcStep(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_LIST_PAGING)
            .replace("{pageIndex}", pageIndex?.toString())
            .replace("{pageSize}", pageSize?.toString())
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getListAdmstrViolationPBProcStep(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getAdmstrViolationPBProcStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.get(url);
    }

    createAdmstrViolationPBProcStep(data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updateAdmstrViolationPBProcStep(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deleteAdmstrViolationPBProcStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion

    //#region AdmstrViolationPBBaseStep

    getListPagingAdmstrViolationPBBaseStep(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_BASE_STEP_LIST_PAGING)
            .replace("{pageIndex}", pageIndex?.toString())
            .replace("{pageSize}", pageSize?.toString())
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getListAdmstrViolationPBBaseStep(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_BASE_STEP_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    createAdmstrViolationPBBaseStep(data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_BASE_STEP_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updateAdmstrViolationPBBaseStep(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_BASE_STEP_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deleteAdmstrViolationPBBaseStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_BASE_STEP_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion
    //#region AdmstrViolationPBProcStepLink

    getListPagingAdmstrViolationPBProcStepLink(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_LINK_LIST_PAGING)
            .replace("{pageIndex}", pageIndex?.toString())
            .replace("{pageSize}", pageSize?.toString())
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getListAdmstrViolationPBProcStepLink(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_LINK_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getAdmstrViolationPBProcStepLink(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_LINK_CRUD)
            .replace("{id}", id);
        return this.http.get(url);
    }

    createAdmstrViolationPBProcStepLink(data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_LINK_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updateAdmstrViolationPBProcStepLink(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_LINK_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deleteAdmstrViolationPBProcStepLink(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_LINK_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion
    //#region AdmstrViolationPBBaseStepUser

    getListPagingAdmstrViolationPBBaseStepUser(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_USER_LIST_PAGING)
            .replace("{pageIndex}", pageIndex?.toString())
            .replace("{pageSize}", pageSize?.toString())
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getListAdmstrViolationLetterUsersByDepartmentId(page: number,searchKey:string, departmentId: string, baseStepId: string){
      let url = this.pbApiUrl.concat(Constant.ADMSTR_VIOLATION_PB_USER_GET_LIST_BY_DEPARTMENT_ID)
      .replace("{page}", "" + page)
      .replace("{searchKey}", searchKey);

      if (departmentId) url = url.replace("{departmentId}", departmentId);
      else url = url.replace("&departmentId={departmentId}", "");
      if (baseStepId) url = url.replace("{baseStepId}", baseStepId);
      else url = url.replace("&baseStepId={baseStepId}", "");

      return this.http.get(url);
    }

    getListAdmstrViolationPBBaseStepUser(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_USER_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    createAdmstrViolationPBBaseStepUser(data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_USER_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updateAdmstrViolationPBBaseStepUser(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_USER_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deleteAdmstrViolationPBBaseStepUser(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_PROC_STEP_USER_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion
    //#region AdmstrViolationPBDocProcStep

    getListPagingAdmstrViolationPBDocProcStep(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_DOC_PROC_STEP_LIST_PAGING)
            .replace("{pageIndex}", pageIndex?.toString())
            .replace("{pageSize}", pageSize?.toString())
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getListAdmstrViolationPBDocProcStep(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_DOC_PROC_STEP_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        if (
            queryParams &&
            Object.keys(queryParams)?.length > 0 &&
            Object.values(queryParams)?.filter(
                (value) => value !== undefined && value !== null
            )?.length > 0
        ) {
            const urlTree = this._router.createUrlTree([""], {
                queryParams,
            });
            const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
            url = url.concat(
                urlTreeSerialize.replace(
                    "/?",
                    url.indexOf("?") === -1 ? "?" : "&"
                )
            );
        }

        return this.http.get(url);
    }

    getAdmstrViolationPBDocProcStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_DOC_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.get(url);
    }

    createAdmstrViolationPBDocProcStep(data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_DOC_PROC_STEP_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updateAdmstrViolationPBDocProcStep(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_DOC_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deleteAdmstrViolationPBDocProcStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_DOC_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    getAssigneeAdmstrViolationPBDocProcStep(nextProcStepLinkId: string) {
        const url = this.pbApiUrl
            .concat(Constant.ADMSTR_VIOLATION_PB_DOC_PROC_STEP_GET_ASSIGNEES)
            .replace("{nextProcStepLinkId}", nextProcStepLinkId);
        return this.http.get(url);
    }

    assignAdmstrViolationPBDocProcStep(data) {
        const url = this.pbApiUrl.concat(
            Constant.ADMSTR_VIOLATION_PB_DOC_PROC_STEP_ASSIGN
        );
        return this.http.post(url, data);
    }

    acceptAdmstrViolationPBDocProcStep(data) {
        const url = this.pbApiUrl.concat(
            Constant.ADMSTR_VIOLATION_PB_DOC_PROC_STEP_ACCEPT
        );
        return this.http.post(url, data);
    }





    //#endregion
}
