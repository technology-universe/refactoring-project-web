import { Injectable } from '@angular/core';
import { Subject } from "rxjs";
import { IMqttMessage, MqttService, MqttConnectionState } from "ngx-mqtt";
import { Observable } from "rxjs";
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';
import { environment } from '@env/environment';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  userId = CacheAll.getCookie(CacheConst.USER_ID);
  deviceId = CacheAll.getCookie(CacheConst.DEVICE_ID);
  user: string = "it2";
  pass: string = "3RP5gQbzfxeJRPxz";
  topicName: string = `${this.userId}/${this.deviceId}`;

  constructor(
    private _mqttService: MqttService,
    private toast: ToastrService,
    private translate: TranslateService
  ) {
    this._mqttService.connect({
      username: this.user, 
      password: this.pass,
      hostname: environment.MQTT.SERVER,
      port: environment.MQTT.PORT,
      protocol: environment.MQTT.PROTOCOL == "wss" ? "wss" : "ws"
    });

    this._mqttService.state.subscribe((s: MqttConnectionState) => {
      const status = s === MqttConnectionState.CONNECTED ? 'CONNECTED' : 'DISCONNECTED';
      if (s == 2)  {
        this.onPublishConnectSuccessfull();
        this._mqttService.state.unsubscribe();
      }
      if (s == 0) {
        this._mqttService.state.unsubscribe();
        this.toast.error(this.translate.instant("error_connection_notification_service"))
      }
    });
  }

  addTopic(): Observable<IMqttMessage> {
    return this._mqttService.observe(this.topicName);
  }

  //subscribe to connection success
  public onConnectSuccessfull = new Subject<object>();
  onConnectSuccessfullEvent = this.onConnectSuccessfull.asObservable();

  onPublishConnectSuccessfull(){
    this.onConnectSuccessfull.next();
  }
}
