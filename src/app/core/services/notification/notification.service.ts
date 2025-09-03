import { Injectable } from '@angular/core';
import { Subject } from "rxjs";
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { Constant } from '@core/constant/api-notification/Constant';
import { DateLib } from '@app/core/lib/date';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  userId;
  deviceId;
  user: string = "it2";
  pass: string = "3RP5gQbzfxeJRPxz";
  topicName: string;
  notificationApiUrl: string = environment.NOTIFICATION_API_URL;

  constructor(
    private http: HttpClient,
    private _cookieService: CookieService
  ) {
    this.userId = this._cookieService.get(CacheConst.USER_ID);
    this.deviceId = this._cookieService.get(CacheConst.DEVICE_ID);
    this.topicName = `${this.userId}/${this.deviceId}`;
  }

  //subscribe to connection success
  public onConnectSuccessfull = new Subject<object>();
  onConnectSuccessfullEvent = this.onConnectSuccessfull.asObservable();

  onPublishConnectSuccessfull(){
    this.onConnectSuccessfull.next();
  }

  getCurrentUserNotificationLog(){
    const url = this.notificationApiUrl.concat(Constant.NOTIFICATION_LOG_OFMINE);
    return this.http.get(url);
  }

  getListPagingCurrentUserNotificationLog(page: number, isRead?: string){
    let url = this.notificationApiUrl.concat(Constant.NOTIFICATION_LOG_OFMINE_LIST_PAGING).replace('{page}', page+"");
    if (isRead) url = url.replace('{isRead}', isRead);
    else url = url.replace('&read={isRead}', "");

    return this.http.get(url);
  }

  getListPagingAllNotificationLogWithin(numberOfDays: number, page: number){
    let toDate = DateLib.toDate("YYYYMMDD");
    let fromDate = DateLib.beforeToDate(numberOfDays, "YYYYMMDD");
    let time = DateLib.timeNow();
    
    const url = this.notificationApiUrl.concat(Constant.NOTIFICATION_LOG_OFMINE_LIST_PAGING_W_DATE)
                                        .replace('{page}', page+"")
                                        .replace('{fromDate}', fromDate + " " + time)
                                        .replace('{toDate}', toDate + " " + time);
    return this.http.get(url);
  }

  readNotificationLog(id: string){
    const url = this.notificationApiUrl.concat(Constant.NOTIFICATION_LOG_READ).replace('{id}', id);
    return this.http.get(url);
  }
}
