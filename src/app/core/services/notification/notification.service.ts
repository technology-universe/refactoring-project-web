import { Injectable } from '@angular/core';
import { IMqttMessage, MqttService } from "ngx-mqtt";
import { Observable } from "rxjs";
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private endpoint: string;
  userId = CacheAll.getCookie(CacheConst.USER_ID);
  deviceId = CacheAll.getCookie(CacheConst.DEVICE_ID);

  constructor(
    private _mqttService: MqttService,
  ) {
    this.endpoint = 'events';
  }

  topic(): Observable<IMqttMessage> {
    let topicName = `${this.userId}/${this.deviceId}`;     
    return this._mqttService.observe(topicName);
  }
  
}
