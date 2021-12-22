import { Injectable } from '@angular/core';
import { SystemLogModel, DatabaseLogModel, FileLogModel, SyncLogModel } from '../models/log.model';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Constant} from '@core/constant/api-system/Constant';
import { ApiReturnModel } from '@shared/models/global.model';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class LogService {
  //auth
  systemApiUrl = environment.SYSTEM_API_URL;
  token: string;
  
  listSystemLog: SystemLogModel[] = [];
  listDatabaseLog: DatabaseLogModel[] = [];
  listFileLog: FileLogModel[] = [];
  listSyncLog: SyncLogModel[] = [];


  //truyền thêm token xác thực khi gọi api ở comp
  constructor( private http: HttpClient) {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    for (let i = 1; i < 500; i = i + 2){
      //system
      this.listSystemLog.push({
        id: i,
        name : "Lê Thị D",
        authorize : 1,
        last_login: "2021/03/15",
        last_logout : "2021/03/15",
        mail: "lethid@sctbd.vn"
      })
      this.listSystemLog.push({
        id: i + 1,
        name : "Nguyễn Văn A",
        authorize : 0,
        last_login: "2021/03/15",
        last_logout : "2021/03/15",
        mail: "nguyenvana@gmail.com"
      })
      //database
      this.listDatabaseLog.push({
        id: i,
        name : "Lê Thị D",
        authorize : 1,
        last_update: "2021/03/15",
        action : "Thêm mới",
        layer: "Cụm công nghiệp"
      })
      this.listDatabaseLog.push({
        id: i + 1,
        name : "Nguyễn Văn A",
        authorize : 0,
        last_update: "2021/03/15",
        action : "Chỉnh sửa",
        layer: "Trạm xăng dầu"
      })
      //File
      this.listFileLog.push({
        id: i,
        name : "Lê Thị D",
        authorize : 1,
        last_update: "2021/03/15",
        action : "Thêm mới",
        file_id: "HS10001"
      })
      this.listFileLog.push({
        id: i + 1,
        name : "Nguyễn Văn A",
        authorize : 0,
        last_update: "2021/03/15",
        action : "Xem",
        file_id: "HS10072"
      })
      //sync
      this.listSyncLog.push({
        id: i,
        name : "Lê Thị D",
        layer : "Dữ liệu cửa hàng xăng dầu",
        last_update: "2021/03/15",
        last_upload : "2021/03/15",
      })
      this.listSyncLog.push({
        id: i + 1,
        name : "Lê Thị D",
        layer : "Dữ liệu các siêu thị",
        last_update: "2021/03/15",
        last_upload : "2021/03/15",
      })
    }
  }

  getListPagingSystemLogs(page: number, sort: string, sortBy:string, searchKey: string, fromDate: string, toDate: string, objClassCode: string, objClassSubCode: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.systemApiUrl.concat(Constant.SM_LOG_LIST_PAGING)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    //sort time
    if (fromDate) url = url.concat("&fromDate=" + fromDate);
    if (toDate) url = url.concat("&toDate=" + toDate);
    //sort obj class
    if (objClassCode) url = url.concat("&objClassCode=" + objClassCode);
    if (objClassCode && objClassSubCode) url = url.concat("&objClassSubCode=" + objClassSubCode);

    return this.http.get(url, {headers: headers});
  }

  getSystemLogDetail(id: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    const url = this.systemApiUrl.concat(Constant.SM_LOG_RD).replace("{id}", "" + id);

    return this.http.get(url, {headers: headers});
  }

  getListPagingAccessLogs(page: number, sort: string, sortBy:string, searchKey: string, fromDate: string, toDate: string, action: string, result: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + this.token
    });
    
    let url = this.systemApiUrl.concat(Constant.SM_ACCESS_LOG_LIST_PAGING)
                                .replace("{page}", "" + page)
                                .replace("{sort}", sort)
                                .replace("{sortBy}", sortBy)
                                .replace("{searchKey}", searchKey);
    //sort time
    if (fromDate) url = url.concat("&fromDate=" + fromDate);
    if (toDate) url = url.concat("&toDate=" + toDate);
    //sort action & result
    if (action) url = url.concat("&actionCode=" + action);
    if (result) url = url.concat("&resultCode=" + result);

    return this.http.get(url, {headers: headers});
  }

  //
  getSystemLog(){
    let data = this.listSystemLog as SystemLogModel[];
    return data;
  }

  getDatabaseLog(){
    let data = this.listDatabaseLog as DatabaseLogModel[];
    return data;
  }

  getFileLog(){
    let data = this.listFileLog as FileLogModel[];
    return data;
  }

  getSyncLog(){
    let data = this.listSyncLog as SyncLogModel[];
    return data;
  }
}
