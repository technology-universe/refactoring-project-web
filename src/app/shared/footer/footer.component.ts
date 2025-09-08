import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { isSTG } from '@app/core/lib/check-province-code';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { environment } from '@env/environment';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent implements OnInit {
  @Output() onToggleFooter = new EventEmitter<any>();

  isShowFooter: boolean =
    JSON.parse(localStorage.getItem('isShowFooter')) ?? true;

  readonly INFORMATION = GlobalVariables.information;
  isSTG = isSTG;
  data: any;
  parsedValue: any;
  host: string;

  constructor(private _pubSubService: PubSubService) {}

  ngOnInit(): void {
    this.host = window.location.hostname;
    this.host =
      this.host === 'localhost'
        ? new URL(environment.HOST_NAME_API).hostname
        : this.host;
    this.getSysParam(this.host);
  }

  handleToggle($event) {
    this.isShowFooter = $event;
    this.onToggleFooter.emit(this.isShowFooter);
    this._pubSubService.onToggleFooter(this.isShowFooter);
  }
  getSysParam(code: string) {
    this._pubSubService.getSysParam(code).subscribe((rs: any) => {
      this.data = rs.data;
      if (this.data) {
        this.parsedValue = JSON.parse(this.data.value);
      } else {
        this.parsedValue = null;
      }
    });
  }
}
