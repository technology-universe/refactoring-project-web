import { Component, Input, OnInit } from '@angular/core';
import { environment } from '@env/environment';

@Component({
  selector: 'app-button-group',
  templateUrl: './button-group.component.html',
  styleUrls: ['./button-group.component.scss'],
})
export class ButtonGroupComponent implements OnInit {
  androidURL: string;
  iosURL: string;
  prefixURL: string;

  constructor() {}

  ngOnInit(): void {
    this.androidURL = environment.DOWNLOAD_APP.ANDROID_URL;
    this.iosURL = environment.DOWNLOAD_APP.IOS_URL;
    this.prefixURL = 'itms-services://' + '?action=download-manifest&url=';
  }
}
