import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BusiProcConstant } from '@core/constant/api-main/BusiProcConstant';
import { CacheAll } from '@core/lib/cache';
import { ActionProcessModel, ActionProcStepModel, SaveProcStepsLinkModel } from '../models/bp.model';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root'
})
export class BPService {
  token: string;
  mainApiUrl = environment.MAIN_API_URL;
  pbApiUrl = environment.PB_API_URL;
  catApiUrl = environment.CAT_API_URL;

  constructor(private http: HttpClient, private _cookieService: CookieService) { 
    this.token = this._cookieService.get(CacheConst.USER_TOKEN);
  }

  //#region Lĩnh vực
  listAdmstrProcedSectors(searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.LIST_ADMSTR_PROCED_SECTOR).replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  listPagingAdmstrProcedSectors(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.LIST_PAGING_ADMSTR_PROCED_SECTOR)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  createAdmstrProcedSector(data: any){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_SECTOR).replace("/{id}","");
    return this.http.post(url, data, {headers: headers});
  }

  readAdmstrProcedSector(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_SECTOR).replace("{id}", id);
    return this.http.get(url, {headers: headers});
  }

  updateAdmstrProcedSector(id: string, data: any){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED_SECTOR).replace("{id}", id);
    return this.http.put(url, data, {headers: headers});
  }
  //#endregion

  //#region Thủ tục hành chính
  listAdmstrProceds(searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.LIST_ADMSTR_PROCED).replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  listAdmstrProcedsByAdmstrProcedSectorId(admstrProcedSectorId: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.LIST_ADMSTR_PROCED_BY_ADMSTR_PROCED_SECTOR_ID).replace("{admstrProcedSectorId}", admstrProcedSectorId);
    return this.http.get(url, {headers: headers});
  }

  listPagingAdmstrProceds(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.LIST_PAGING_ADMSTR_PROCED)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  createAdmstrProced(data: any){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED).replace("/{id}","");
    return this.http.post(url, data, {headers: headers});
  }

  readAdmstrProced(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED).replace("{id}", id);
    return this.http.get(url, {headers: headers});
  }

  updateAdmstrProced(id: string, data: any){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.catApiUrl.concat(BusiProcConstant.CRUD_ADMSTR_PROCED).replace("{id}", id);
    return this.http.put(url, data, {headers: headers});
  }
  //#endregion

  //#region Quy trình nghiệp vụ
  listProcs(admstrProcedSectorId: string, admstrProcedId: string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.pbApiUrl.concat(BusiProcConstant.LIST_PROC).replace("{searchKey}", searchKey);

    if (admstrProcedSectorId) url = url.replace("{admstrProcedSectorId}", admstrProcedSectorId)
    else url = url.replace("&admstrProcedSectorId={admstrProcedSectorId}", "");
    
    if (admstrProcedId) url = url.replace("{admstrProcedId}", admstrProcedId)
    else url = url.replace("&admstrProcedId={admstrProcedId}", "");
    
    return this.http.get(url, {headers: headers});
  }

  listPagingProcs(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.LIST_PAGING_PROC)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  createProc(data: ActionProcessModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_PROC).replace("/{id}","");
    return this.http.post(url, data, {headers: headers});
  }

  readProc(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_PROC).replace("{id}", id);
    return this.http.get(url, {headers: headers});
  }

  updateProc(id: string, data: ActionProcessModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_PROC).replace("{id}", id);
    return this.http.put(url, data, {headers: headers});
  }

  deleteProc(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_PROC).replace("{id}", id);
    return this.http.delete(url, {headers: headers});
  }
  //#endregion

  //#region Bước tổng hợp trong quy trình nghiệp vụ
  listProcSteps(admstrProcedSectorId: string, admstrProcedId: string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.LIST_PROC_STEP)
                              .replace("{admstrProcedSectorId}", admstrProcedSectorId)
                              .replace("{admstrProcedId}", admstrProcedId)
                              .replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  listPagingProcSteps(admstrProcedSectorId: string, admstrProcedId: string, page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.pbApiUrl.concat(BusiProcConstant.LIST_PAGING_PROC_STEP)
                                .replace("{admstrProcedSectorId}", admstrProcedSectorId)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    if (admstrProcedId) url = url.replace("{admstrProcedId}", admstrProcedId);
    else url = url.replace("&admstrProcedId={admstrProcedId}", "");
    
    return this.http.get(url, {headers: headers});
  }

  createProcStep(data: ActionProcStepModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP).replace("/{id}","");
    return this.http.post(url, data, {headers: headers});
  }

  readProcStep(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP).replace("{id}", id);
    return this.http.get(url, {headers: headers});
  }

  updateProcStep(id: string, data: ActionProcStepModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP).replace("{id}", id);
    return this.http.put(url, data, {headers: headers});
  }

  deleteProcStep(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_PROC_STEP).replace("{id}", id);
    return this.http.delete(url, {headers: headers});
  }
  //#endregion

  //#region Liên kết Bước tổng hợp
  listProcStepsLink(admstrProcedSectorId: string, admstrProcedId: string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.LIST_PROC_STEP_LINK)
                              .replace("{admstrProcedSectorId}", admstrProcedSectorId)
                              .replace("{admstrProcedId}", admstrProcedId)
                              .replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  listPagingProcStepsLink(admstrProcedSectorId: string, admstrProcedId: string, page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.pbApiUrl.concat(BusiProcConstant.LIST_PAGING_PROC_STEP_LINK)
                                .replace("{admstrProcedSectorId}", admstrProcedSectorId)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    if (admstrProcedId) url = url.replace("{admstrProcedId}", admstrProcedId);
    else url = url.replace("&admstrProcedId={admstrProcedId}", "");
    
    return this.http.get(url, {headers: headers});
  }

  saveProcStepsLink(admstrProcedSectorId: string, admstrProcedId: string, data: SaveProcStepsLinkModel[]){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    let saveData = {
      admstrProcedSectorId: admstrProcedSectorId,
      admstrProcedId: admstrProcedId,
      sourceTargets: data
    }
    
    const url = this.pbApiUrl.concat(BusiProcConstant.SAVE_PROC_STEP_LINK);
    return this.http.post(url, saveData, {headers: headers});
  }
  //#endregion

  //#region Bước cơ bản trong quy trình nghiệp vụ
  listBaseSteps(searchKey: string, sort: string = "asc", sortBy: string = "seqNum"){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.LIST_BASE_STEP)
    .replace("{searchKey}", searchKey)
    .replace("{sort}", sort)
    .replace("{sortBy}", sortBy);
    return this.http.get(url, {headers: headers});
  }

  listPagingBaseSteps(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.LIST_PAGING_BASE_STEP)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  createBaseStep(data: any){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_BASE_STEP).replace("/{id}","");
    return this.http.post(url, data, {headers: headers});
  }

  readBaseStep(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_BASE_STEP).replace("{id}", id);
    return this.http.get(url, {headers: headers});
  }

  updateBaseStep(id: string, data: any){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_BASE_STEP).replace("{id}", id);
    return this.http.put(url, data, {headers: headers});
  }

  deleteBaseStep(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.pbApiUrl.concat(BusiProcConstant.CRUD_BASE_STEP).replace("{id}", id);
    return this.http.delete(url, {headers: headers});
  }
  //#endregion
}
