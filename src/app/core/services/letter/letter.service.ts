import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Router, UrlSerializer } from "@angular/router";
import { Constant } from "@app/core/constant/api-main/Constant";
import { environment } from "@env/environment";

@Injectable({
    providedIn: "root",
})
export class LetterService {
    pbApiUrl = environment.PB_API_URL;

    constructor(
        private http: HttpClient,
        private _router: Router,
        private _urlSerializer: UrlSerializer
    ) {}

    //#region LetterApplicant

    getListPagingLetterApplicant(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.LETTER_APPLICANT_LIST_PAGING)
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

    getListLetterApplicant(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.LETTER_APPLICANT_LIST)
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

    createLetterApplicant(data) {
        const url = this.pbApiUrl
            .concat(Constant.LETTER_APPLICANT_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updateLetterApplicant(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.LETTER_APPLICANT_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deleteLetterApplicant(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.LETTER_APPLICANT_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }
    //#region PBLetter

    getListPagingPBLetter(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_LIST_PAGING)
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

    getListPBLetter(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_LIST)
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

    getPBLetter(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_CRUD)
            .replace("{id}", id);
        return this.http.get(url);
    }

    createPBLetter(data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updatePBLetter(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deletePBLetter(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion
    //#region PBLetterProcStep

    getListPagingPBLetterProcStep(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_LIST_PAGING)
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

    getListPBLetterProcStep(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_LIST)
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

    getPBLetterProcStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.get(url);
    }

    createPBLetterProcStep(data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updatePBLetterProcStep(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deletePBLetterProcStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion

    //#region PBLetterBaseStep

    getListPagingPBLetterBaseStep(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_BASE_STEP_LIST_PAGING)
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

    getListPBLetterBaseStep(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_BASE_STEP_LIST)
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

    createPBLetterBaseStep(data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_BASE_STEP_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updatePBLetterBaseStep(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_BASE_STEP_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deletePBLetterBaseStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_BASE_STEP_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion
    //#region PBLetterProcStepLink

    getListPagingPBLetterProcStepLink(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_LINK_LIST_PAGING)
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

    getListPBLetterProcStepLink(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_LINK_LIST)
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

    getPBLetterProcStepLink(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_LINK_CRUD)
            .replace("{id}", id);
        return this.http.get(url);
    }

    createPBLetterProcStepLink(data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_LINK_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updatePBLetterProcStepLink(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_LINK_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deletePBLetterProcStepLink(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_LINK_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion
    //#region PBLetterBaseStepUser

    getListPagingPBLetterBaseStepUser(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_USER_LIST_PAGING)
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

    getListLetterUsersByDepartmentId(page: number,searchKey:string, departmentId: string, baseStepId: string){
      let url = this.pbApiUrl.concat(Constant.PB_LETTER_USER_GET_LIST_BY_DEPARTMENT_ID)
      .replace("{page}", "" + page)
      .replace("{searchKey}", searchKey);
  
      if (departmentId) url = url.replace("{departmentId}", departmentId);
      else url = url.replace("&departmentId={departmentId}", "");
      if (baseStepId) url = url.replace("{baseStepId}", baseStepId);
      else url = url.replace("&baseStepId={baseStepId}", "");
  
      return this.http.get(url);
    }

    getListPBLetterBaseStepUser(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_USER_LIST)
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

    createPBLetterBaseStepUser(data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_USER_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updatePBLetterBaseStepUser(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_USER_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deletePBLetterBaseStepUser(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_PROC_STEP_USER_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    //#endregion
    //#region PBLetterDocProcStep

    getListPagingPBLetterDocProcStep(
        pageIndex: number = 1,
        pageSize: number = 10,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_DOC_PROC_STEP_LIST_PAGING)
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

    getListPBLetterDocProcStep(
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        queryParams?: any
    ) {
        let url = this.pbApiUrl
            .concat(Constant.PB_LETTER_DOC_PROC_STEP_LIST)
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

    getPBLetterDocProcStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_DOC_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.get(url);
    }

    createPBLetterDocProcStep(data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_DOC_PROC_STEP_CRUD)
            .replace("/{id}", "");
        return this.http.post(url, data);
    }

    updatePBLetterDocProcStep(id: string, data) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_DOC_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.put(url, data);
    }

    deletePBLetterDocProcStep(id: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_DOC_PROC_STEP_CRUD)
            .replace("{id}", id);
        return this.http.delete(url);
    }

    getAssigneePBLetterDocProcStep(nextProcStepLinkId: string) {
        const url = this.pbApiUrl
            .concat(Constant.PB_LETTER_DOC_PROC_STEP_GET_ASSIGNEES)
            .replace("{nextProcStepLinkId}", nextProcStepLinkId);
        return this.http.get(url);
    }

    assignPBLetterDocProcStep(data) {
        const url = this.pbApiUrl.concat(
            Constant.PB_LETTER_DOC_PROC_STEP_ASSIGN
        );
        return this.http.post(url, data);
    }

    acceptPBLetterDocProcStep(data) {
        const url = this.pbApiUrl.concat(
            Constant.PB_LETTER_DOC_PROC_STEP_ACCEPT
        );
        return this.http.post(url, data);
    }





    //#endregion
}
