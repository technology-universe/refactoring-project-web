import { Component, OnInit, ViewChild } from '@angular/core';
// import { UserDataModel } from '@app/shared/models/auth.model';
// import { BaseStepPermissionComponent } from './base-step-permission/base-step-permission.component';
import { BaseStepModel } from '@app/pages/major-handling/shared/models/bp.model';
import { ConfigUserComponent } from './config-user/config-user.component';

@Component({
  selector: 'app-business-process-permission',
  templateUrl: './business-process-permission.component.html',
  styleUrls: ['./business-process-permission.component.scss']
})
export class BusinessProcessPermissionComponent implements OnInit {
  // @ViewChild(BaseStepPermissionComponent) _baseStepPerm: BaseStepPermissionComponent;
  @ViewChild(ConfigUserComponent) _configUserPerm: ConfigUserComponent;

  constructor() { }

  ngOnInit(): void {
  }

  // onSelectedUser($event: UserDataModel){
  //   this._baseStepPerm.subscribeFromSelectionUser($event);
  // }

  onSelectedBaseStep($event: BaseStepModel) {
    this._configUserPerm.subscribeFromSelectionBaseStep($event);
  }

}
