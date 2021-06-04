import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { CacheAll } from '@core/lib/cache';
import { RecipientModel, ActionRecipientModel } from '../models/recipient.model';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class RecipientService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  token: string;
  sampleData: any = {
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
   getListRecipients(stepId: string, searchKey: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_BPR_GET_LIST)
                                 .replace("{searchKey}", searchKey)
                                 .replace("{busiProcStepId}", stepId);
    return this.http.get(url, {headers: headers});
  }

  createRecipient(data: ActionRecipientModel){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_BPR_CREATE);
    return this.http.post(url, data, {headers: headers});
  }

  deleteRecipientById(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_BPR_DELETE_BY_ID).replace("{id}", id);
    return this.http.delete(url, {headers: headers});
  }

  deleteRecipientByStepId(stepId: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_BPR_DELETE_BY_BPS_ID).replace("{busiProcStepId}", stepId);
    return this.http.delete(url, {headers: headers});
  }

  deleteRecipientByRecipientId(recipientId: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_BPR_DELETE_BY_RECIPIENT_ID).replace("{recipientId}", recipientId);
    return this.http.delete(url, {headers: headers});
  }
  
  deleteRecipientByStepIdAndRecipientId(stepId: string, recipientId: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });

    const url = this.systemApiUrl.concat(Constant.SM_BPR_DELETE_BY_BPS_AND_RECIPIENT_ID).replace("{busiProcStepId}", stepId).replace("{recipientId}", recipientId);
    return this.http.delete(url, {headers: headers});
  }
}
