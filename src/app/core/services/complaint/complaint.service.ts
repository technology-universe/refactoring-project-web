import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { Router, UrlSerializer } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class ComplaintService {
  mainApiUrl = environment.MAIN_API_URL;
  pbApiUrl = environment.PB_API_URL;

  constructor(
    private http: HttpClient,
    private _router: Router,
    private _urlSerializer: UrlSerializer
  ) {}

  //#region Complainant

  getListPagingComplainant(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAINANT_LIST_PAGING)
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

  getListComplainant(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAINANT_LIST)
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

  createComplainant(data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAINANT_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainant(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAINANT_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainant(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAINANT_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainLetter

  getListPagingComplainLetter(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_LETTER_LIST_PAGING)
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

  getListComplainLetter(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_LETTER_LIST)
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

  getComplainLetter(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_LETTER_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  getComplainLetterByCode(code: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_LETTER_GET_BY_CODE)
      .replace('{code}', code);
    return this.http.get(url);
  }

  createComplainLetter(data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_LETTER_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainLetter(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_LETTER_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainLetter(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_LETTER_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainPBProcStepLink

  getListPagingComplainPBProcStepLink(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_LINK_LIST_PAGING)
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

  getListComplainPBProcStepLink(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_LINK_LIST)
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

  getComplainPBProcStepLink(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_LINK_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createComplainPBProcStepLink(data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_LINK_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainPBProcStepLink(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_LINK_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainPBProcStepLink(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_LINK_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainPBBaseStep

  getListPagingComplainPBBaseStep(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_BASE_STEP_LIST_PAGING)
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

  getListComplainPBBaseStep(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_BASE_STEP_LIST)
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

  createComplainPBBaseStep(data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_BASE_STEP_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainPBBaseStep(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_BASE_STEP_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainPBBaseStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_BASE_STEP_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainPBBaseStepUser

  getListPagingComplainPBBaseStepUser(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_USER_LIST_PAGING)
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

  getListComplainPBBaseStepUser(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_USER_LIST)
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

  createComplainPBBaseStepUser(data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_USER_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainPBBaseStepUser(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_USER_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainPBBaseStepUser(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_USER_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainPBProcStep

  getListPagingComplainPBProcStep(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_LIST_PAGING)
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

  getListComplainPBProcStep(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_LIST)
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

  getComplainPBProcStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createComplainPBProcStep(data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainPBProcStep(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainPBProcStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainPBDocProcStep

  getListPagingComplainPBDocProcStep(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_DOC_PROC_STEP_LIST_PAGING)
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

  getListComplainPBDocProcStep(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_DOC_PROC_STEP_LIST)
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

  getComplainPBDocProcStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_DOC_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createComplainPBDocProcStep(data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_DOC_PROC_STEP_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainPBDocProcStep(id: string, data) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_DOC_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainPBDocProcStep(id: string) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_DOC_PROC_STEP_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  getAssigneeComplainPBDocProcStep(nextProcStepLinkId: string) {
    const url = this.pbApiUrl
      .concat(Constant.COMPLAIN_PB_DOC_PROC_STEP_GET_ASSIGNEES)
      .replace('{nextProcStepLinkId}', nextProcStepLinkId);
    return this.http.get(url);
  }

  assignComplainPBDocProcStep(data) {
    const url = this.pbApiUrl.concat(Constant.COMPLAIN_PB_DOC_PROC_STEP_ASSIGN);
    return this.http.post(url, data);
  }

  acceptComplainPBDocProcStep(data) {
    const url = this.pbApiUrl.concat(Constant.COMPLAIN_PB_DOC_PROC_STEP_ACCEPT);
    return this.http.post(url, data);
  }

  confirmedComplainPBDocProcStep(data) {
    const url = this.pbApiUrl.concat(
      Constant.COMPLAIN_PB_DOC_PROC_STEP_CONFIRMED
    );
    return this.http.post(url, data);
  }

  unverifiedComplainPBDocProcStep(data) {
    const url = this.pbApiUrl.concat(
      Constant.COMPLAIN_PB_DOC_PROC_STEP_UNVERIFIED
    );
    return this.http.post(url, data);
  }

  discussComplainPBDocProcStep(data) {
    const url = this.pbApiUrl.concat(
      Constant.COMPLAIN_PB_DOC_PROC_STEP_DISCUSS
    );
    return this.http.post(url, data);
  }

  decisionComplainPBDocProcStep(data) {
    const url = this.pbApiUrl.concat(
      Constant.COMPLAIN_PB_DOC_PROC_STEP_DECISION
    );
    return this.http.post(url, data);
  }

  //#endregion

  //#region VerificationTeam

  getListPagingVerificationTeam(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.VERIFICATION_TEAM_LIST_PAGING)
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
      .concat(Constant.VERIFICATION_TEAM_LIST)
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
      .concat(Constant.VERIFICATION_TEAM_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createVerificationTeam(data) {
    const url = this.mainApiUrl
      .concat(Constant.VERIFICATION_TEAM_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateVerificationTeam(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.VERIFICATION_TEAM_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteVerificationTeam(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.VERIFICATION_TEAM_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region VerificationMember

  getListPagingVerificationMember(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.VERIFICATION_MEMBER_LIST_PAGING)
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
      .concat(Constant.VERIFICATION_MEMBER_LIST)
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
      .concat(Constant.VERIFICATION_MEMBER_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createVerificationMember(data) {
    const url = this.mainApiUrl
      .concat(Constant.VERIFICATION_MEMBER_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateVerificationMember(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.VERIFICATION_MEMBER_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteVerificationMember(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.VERIFICATION_MEMBER_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainMeetingMinutes

  getListPagingComplainMeetingMinutes(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_LIST_PAGING)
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

  getListComplainMeetingMinutes(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_LIST)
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

  getComplainMeetingMinutes(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createComplainMeetingMinutes(data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainMeetingMinutes(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainMeetingMinutes(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainMeetingMinutesDiscuss

  getListPagingComplainMeetingMinutesDiscuss(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_LIST_PAGING)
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

  getListComplainMeetingMinutesDiscuss(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CRUD)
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

  getComplainMeetingMinutesDiscuss(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createComplainMeetingMinutesDiscuss(data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainMeetingMinutesDiscuss(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainMeetingMinutesDiscuss(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainMMDiscussMapUser

  getListPagingComplainMMDiscussMapUser(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_MAP_USER_LIST_PAGING)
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

  getListComplainMMDiscussMapUser(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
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

  getComplainMMDiscussMapUser(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createComplainMMDiscussMapUser(data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainMMDiscussMapUser(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainMMDiscussMapUser(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_MAP_USER_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainMeetingMinutesDiscussResult

  getListPagingComplainMeetingMinutesDiscussResult(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_RESULT_LIST_PAGING)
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

  getListComplainMeetingMinutesDiscussResult(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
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

  getComplainMeetingMinutesDiscussResult(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createComplainMeetingMinutesDiscussResult(data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainMeetingMinutesDiscussResult(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainMeetingMinutesDiscussResult(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_RESULT_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion

  //#region ComplainMeetingMinutesDiscussContent

  getListPagingComplainMeetingMinutesDiscussContent(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CONTENT_LIST_PAGING)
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

  getListComplainMeetingMinutesDiscussContent(
    sortBy: string,
    sortOrder: string,
    searchKey: string,
    queryParams?: any
  ) {
    let url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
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

  getComplainMeetingMinutesDiscussContent(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
      .replace('{id}', id);
    return this.http.get(url);
  }

  createComplainMeetingMinutesDiscussContent(data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
      .replace('/{id}', '');
    return this.http.post(url, data);
  }

  updateComplainMeetingMinutesDiscussContent(id: string, data) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
      .replace('{id}', id);
    return this.http.put(url, data);
  }

  deleteComplainMeetingMinutesDiscussContent(id: string) {
    const url = this.mainApiUrl
      .concat(Constant.COMPLAIN_MEETING_MINUTES_DISCUSS_CONTENT_CRUD)
      .replace('{id}', id);
    return this.http.delete(url);
  }

  //#endregion
}
