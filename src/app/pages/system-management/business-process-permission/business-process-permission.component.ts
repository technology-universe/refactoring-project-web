import { Component, OnInit, ViewChild } from '@angular/core';
import { UserDataModel } from '@app/shared/models/auth.model';
import { BaseStepPermissionComponent } from './base-step-permission/base-step-permission.component';

@Component({
  selector: 'app-business-process-permission',
  templateUrl: './business-process-permission.component.html',
  styleUrls: ['./business-process-permission.component.scss']
})
export class BusinessProcessPermissionComponent implements OnInit {
  @ViewChild(BaseStepPermissionComponent) _baseStepPerm: BaseStepPermissionComponent;

  constructor() { }

  ngOnInit(): void {
  }

  onSelectedUser($event: UserDataModel){
    this._baseStepPerm.subscribeFromSelectionUser($event);
  }

}
