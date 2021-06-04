import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { ActionStepModel, StepModel } from '../models/step.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class StepService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  token: string;
  sampleData: StepModel = {
    id: "",
    name: "",
    code: "",
    handlingTime: 0,
    sequenceNumber: 0,
    upcExpWarningTime: 0,
  }
  constructor(private http: HttpClient) { 
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
  }
  //////////////////////////////////////
  getListSteps(searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_BPS_GET_LIST).replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  getListPagingSteps(page: number, sort: string, sortBy:string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_BPS_LIST_PAGING)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    return this.http.get(url, {headers: headers});
  }

  getStepDetail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_BPS_DETAIL).replace("{id}", id);
    return this.http.get(url, {headers: headers});
  }

  updateStep(id: string, data: ActionStepModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_BPS_UPDATE).replace("{id}", id);
    return this.http.put(url, data, {headers: headers});
  }

  createStep(data: ActionStepModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_BPS_CREATE);
    return this.http.post(url, data, {headers: headers});
  }

  deleteStep(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_BPS_DELETE).replace("{id}", id);
    return this.http.delete(url, {headers: headers});
  }
}
