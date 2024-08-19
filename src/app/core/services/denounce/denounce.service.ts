import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { Router, UrlSerializer } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class DenounceService {
  mainApiUrl = environment.MAIN_API_URL;
  pbApiUrl = environment.PB_API_URL;


  constructor(
    private http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  //#region ApplicantDenounce

  getListPagingApplicantDenounce(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.APPLICANT_DENOUNCE_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListApplicantDenounce(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.APPLICANT_DENOUNCE_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  createApplicantDenounce(data) {
    const url = this.mainApiUrl
      .concat(Constant.APPLICANT_DENOUNCE_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateApplicantDenounce(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.APPLICANT_DENOUNCE_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteApplicantDenounce(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.APPLICANT_DENOUNCE_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenounceLetter

  getListPagingDenounceLetter(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_LETTER_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenounceLetter(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_LETTER_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getDenounceLetter(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_LETTER_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  getDenounceLetterByCode(code: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_LETTER_GET_BY_CODE)
      .replace('{code}', code);
    return this.http.get(url);
  }

  createDenounceLetter(data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_LETTER_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenounceLetter(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_LETTER_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenounceLetter(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_LETTER_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenouncePBProcStepLink

  getListPagingDenouncePBProcStepLink(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_LINK_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenouncePBProcStepLink(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_LINK_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getDenouncePBProcStepLink(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_LINK_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createDenouncePBProcStepLink(data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_LINK_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenouncePBProcStepLink(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_LINK_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenouncePBProcStepLink(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_LINK_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenouncePBBaseStep

  getListPagingDenouncePBBaseStep(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_BASE_STEP_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenouncePBBaseStep(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_BASE_STEP_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  createDenouncePBBaseStep(data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_BASE_STEP_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenouncePBBaseStep(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_BASE_STEP_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenouncePBBaseStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_BASE_STEP_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenouncePBBaseStepUser

  getListPagingDenouncePBBaseStepUser(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_USER_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenouncePBBaseStepUser(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_USER_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  createDenouncePBBaseStepUser(data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_USER_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenouncePBBaseStepUser(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_USER_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenouncePBBaseStepUser(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_USER_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenouncePBProcStep

  getListPagingDenouncePBProcStep(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenouncePBProcStep(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getDenouncePBProcStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createDenouncePBProcStep(data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenouncePBProcStep(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenouncePBProcStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenouncePBDocProcStep

  getListPagingDenouncePBDocProcStep(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_DOC_PROC_STEP_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenouncePBDocProcStep(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_DOC_PROC_STEP_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getDenouncePBDocProcStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_DOC_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createDenouncePBDocProcStep(data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_DOC_PROC_STEP_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenouncePBDocProcStep(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_DOC_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenouncePBDocProcStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_DOC_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  getAssigneeDenouncePBDocProcStep(nextProcStepLinkId: string) {
    const url = this.pbApiUrl
      .concat(Constant.DENOUNCE_PB_DOC_PROC_STEP_GET_ASSIGNEES)
      .replace('{nextProcStepLinkId}', nextProcStepLinkId);
    return this.http.get(url);
  }

  assignDenouncePBDocProcStep(data) {
    const url = this.pbApiUrl.concat(Constant.DENOUNCE_PB_DOC_PROC_STEP_ASSIGN);
    return this.http.post(url, data);
  }

  acceptDenouncePBDocProcStep(data) {
    const url = this.pbApiUrl.concat(Constant.DENOUNCE_PB_DOC_PROC_STEP_ACCEPT);
    return this.http.post(url, data);
  }

  confirmedDenouncePBDocProcStep(data) {
    const url = this.pbApiUrl.concat(
      Constant.DENOUNCE_PB_DOC_PROC_STEP_CONFIRMED
    );
    return this.http.post(url, data);
  }

  unverifiedDenouncePBDocProcStep(data) {
    const url = this.pbApiUrl.concat(
      Constant.DENOUNCE_PB_DOC_PROC_STEP_UNVERIFIED
    );
    return this.http.post(url, data);
  }

  discussDenouncePBDocProcStep(data) {
    const url = this.pbApiUrl.concat(
      Constant.DENOUNCE_PB_DOC_PROC_STEP_DISCUSS
    );
    return this.http.post(url, data);
  }

  decisionDenouncePBDocProcStep(data) {
    const url = this.pbApiUrl.concat(
      Constant.DENOUNCE_PB_DOC_PROC_STEP_DECISION
    );
    return this.http.post(url, data);
  }

  //#endregion

  //#region DenounceVerificationTeam

  getListPagingVerificationTeam(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_TEAM_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListVerificationTeam(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_TEAM_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getVerificationTeam(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_TEAM_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createVerificationTeam(data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_TEAM_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateVerificationTeam(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_TEAM_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteVerificationTeam(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_TEAM_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenounceVerificationMember

  getListPagingVerificationMember(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_MEMBER_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListVerificationMember(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_MEMBER_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getVerificationMember(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_MEMBER_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createVerificationMember(data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_MEMBER_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateVerificationMember(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_MEMBER_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteVerificationMember(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_VERIFICATION_MEMBER_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenounceMeetingMinutes

  getListPagingDenounceMeetingMinutes(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenounceMeetingMinutes(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_LIST)
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getDenounceMeetingMinutes(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createDenounceMeetingMinutes(data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenounceMeetingMinutes(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenounceMeetingMinutes(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenounceMeetingMinutesDiscuss

  getListPagingDenounceMeetingMinutesDiscuss(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenounceMeetingMinutesDiscuss(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CRUD)
      .replace('/{id}', '')
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getDenounceMeetingMinutesDiscuss(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createDenounceMeetingMinutesDiscuss(data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenounceMeetingMinutesDiscuss(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenounceMeetingMinutesDiscuss(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenounceMMDiscussMapUser

  getListPagingDenounceMMDiscussMapUser(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_MAP_USER_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenounceMMDiscussMapUser(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
      .replace('/{id}', '')
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getDenounceMMDiscussMapUser(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createDenounceMMDiscussMapUser(data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenounceMMDiscussMapUser(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenounceMMDiscussMapUser(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenounceMeetingMinutesDiscussResult

  getListPagingDenounceMeetingMinutesDiscussResult(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_RESULT_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenounceMeetingMinutesDiscussResult(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
      .replace('/{id}', '')
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getDenounceMeetingMinutesDiscussResult(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createDenounceMeetingMinutesDiscussResult(data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenounceMeetingMinutesDiscussResult(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenounceMeetingMinutesDiscussResult(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region DenounceMeetingMinutesDiscussContent

  getListPagingDenounceMeetingMinutesDiscussContent(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CONTENT_LIST_PAGING)
      .replace('{pageIndex}', pageIndex?.toString())
      .replace('{pageSize}', pageSize?.toString())
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getListDenounceMeetingMinutesDiscussContent(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
      .replace('/{id}', '')
      .replace('{sortBy}', sortBy)
      .replace('{sortOrder}', sortOrder)
      .replace('{searchKey}', searchKey);

    if (
      queryParams &&
      Object.keys(queryParams)?.length > 0 &&
      Object.values(queryParams)?.filter(
        (value) => value !== undefined && value !== null
      )?.length > 0
    ) {
      const urlTree = this._router.createUrlTree([''], {
        queryParams,
      });
      const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
      url = url.concat(
        urlTreeSerialize.replace('/?', url.indexOf('?') === -1 ? '?' : '&')
      );
    }

    return this.http.get(url);
  }

  getDenounceMeetingMinutesDiscussContent(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createDenounceMeetingMinutesDiscussContent(data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateDenounceMeetingMinutesDiscussContent(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteDenounceMeetingMinutesDiscussContent(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.DENOUNCE_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion
}
