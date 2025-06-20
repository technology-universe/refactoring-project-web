import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-system/Constant';
import { CreateLGSPModel, LGSPsModel, UpdateLGSPModel } from '../models/lgsp.model';
import { TRISTATECHECKBOX_VALUE_ACCESSOR } from 'primeng/tristatecheckbox';

@Injectable({
    providedIn: 'root'
  })
  export class LgspService {
    systemApiUrl = environment.SYSTEM_API_URL;
    mainApiUrl = environment.MAIN_API_URL;
    catApiUrl = environment.CAT_API_URL;
   
    constructor(private http: HttpClient) { }

    getListLGSPPaging(page: number, pageSize: number, searchKey: string) {
        const url = this.systemApiUrl.concat(Constant.SYS_LGSP_CONNECTION_LIST_PAGING)
          .replace('{page}', page.toString())
          .replace('{pageSize}', pageSize.toString())
          .replace('{sortBy}', 'createdAt')
          .replace('{sortOrder}', 'desc')
          .replace('{searchKey}', searchKey);    
        return this.http.get(url);
    }

    getLGSPById(lgsp_id: string){
        const url = this.systemApiUrl.concat(Constant.SYS_LGSP_CONNECTION_CRUD).replace('{id}', lgsp_id);
        return this.http.get(url);
    }
    
    createLGSP(data: CreateLGSPModel){
        const url = this.systemApiUrl.concat(Constant.SYS_LGSP_CONNECTION);  
        return this.http.post(url, data);
      }
       
    updateLGSP(lgsp_id: string, data: UpdateLGSPModel){
        const url = this.systemApiUrl.concat(Constant.SYS_LGSP_CONNECTION_CRUD).replace('{id}', lgsp_id);
        return this.http.put(url, data);
      }
    
    deleteLGSP(lgsp_id: string){
        const url = this.systemApiUrl.concat(Constant.SYS_LGSP_CONNECTION_CRUD).replace('{id}', lgsp_id);
        return this.http.delete(url);
      }
    getType(){
      const url = this.catApiUrl.concat(Constant.SYS_LGSP_CONNECTION_TYPE)
      .concat('?sortBy=code')
      return this.http.get(url);
    }
    getTypeLimitRequest(){
      const url = this.catApiUrl.concat(Constant.SYS_LGSP_CONNECTION_TYPE_LIMITREQUEST)
      .concat('?sortBy=code&sortOrder=desc')
      return this.http.get(url);
    }

    // Lgsp Permission
    Perm_getListByLgspId(lgsp_id:string) {
      const url = this.systemApiUrl.concat(Constant.SYS_LGSP_CONNECTION_PERMISSION_BY_LGSP_ID).replace('{id}', lgsp_id);
      return this.http.get(url);
    }

    Perm_update(data:any){
      const url = this.systemApiUrl.concat(Constant.SYS_LGSP_CONNECTION_PERMISSION_CRUD_BY_LGSP_ID);
      return this.http.put(url, data);
    }

    // Lgsp Token
    getListTokenByLgspId(lgspId:string, searchKey:string){
      const url = this.systemApiUrl.concat(Constant.SYS_TOKEN_LGSP_CONNECTION_BY_LGSP_ID)
      .replace('{id}', lgspId)
      .replace('{searchKey}', searchKey);
      return this.http.get(url);
    }

    getTokenById(tokenId:string){
      const url = this.systemApiUrl.concat(Constant.SYS_TOKEN_LGSP_CONNECTION_CRUD_BY_LGSP_ID)
      .replace('{id}', tokenId);
      return this.http.get(url);
    }

    createToken(data:any){
      const url = this.systemApiUrl.concat(Constant.SYS_TOKEN_LGSP_CONNECTION_CRUD_BY_LGSP_ID)
      .replace('/{id}', '');
      return this.http.post(url,data);
    }
    
    updateToken(tokenId:string, data:any){
      const url = this.systemApiUrl.concat(Constant.SYS_TOKEN_LGSP_CONNECTION_CRUD_BY_LGSP_ID)
      .replace('{id}', tokenId);
      return this.http.put(url,data);
    }
    deleteToken(tokenId:string){
      const url = this.systemApiUrl.concat(Constant.SYS_TOKEN_LGSP_CONNECTION_CRUD_BY_LGSP_ID)
      .replace('{id}', tokenId);
      return this.http.delete(url);
    }
    
    
}