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
  
  isShowFooter: boolean = JSON.parse(localStorage.getItem('isShowFooter')) ?? true;

  readonly INFORMATION = GlobalVariables.information;
  isSTG = isSTG;

  constructor(private _pubSubService: PubSubService) {}

  ngOnInit(): void {}

  handleToggle($event) {
    this.isShowFooter = $event
    this.onToggleFooter.emit(this.isShowFooter);
    this._pubSubService.onToggleFooter(this.isShowFooter);
  }
}
