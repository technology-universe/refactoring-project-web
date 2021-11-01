import { Injectable } from '@angular/core';
import { IMqttMessage, MqttService, MqttConnectionState } from "ngx-mqtt";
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
  user: string = "it2";
  pass: string = "3RP5gQbzfxeJRPxz";
  topicName: string = `${this.userId}/${this.deviceId}`;

  constructor(
    private _mqttService: MqttService,
  ) {
    this._mqttService.connect({username: this.user, password: this.pass});
    this.endpoint = 'events';
    this._mqttService.state.subscribe((s: MqttConnectionState) => {
      const status = s === MqttConnectionState.CONNECTED ? 'CONNECTED' : 'DISCONNECTED';
      console.log(`Mqtt client connection status: ${status}`);
      console.log(`Mqtt client subscribe for topic: ${this.topicName}`);
    });
  }

  topic(): Observable<IMqttMessage> {
    return this._mqttService.observe(this.topicName);
  }
}
