import { Component, OnInit, ViewChild } from '@angular/core';
import { BaseStepModel } from '@app/pages/major-handling/shared/models/bp.model';
import { ConfigUserComponent } from './config-user/config-user.component';

@Component({
  selector: 'app-business-process-permission',
  templateUrl: './business-process-permission.component.html',
  styleUrls: ['./business-process-permission.component.scss']
})
export class BusinessProcessPermissionComponent implements OnInit {
  @ViewChild(ConfigUserComponent) _configUserPerm: ConfigUserComponent;

  constructor() { }

  ngOnInit(): void {
  }

  onSelectedBaseStep($event: BaseStepModel) {
    this._configUserPerm.subscribeFromSelectionBaseStep($event);
  }

}
