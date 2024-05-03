import { Component, OnInit } from '@angular/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-dialogue-result-management',
  templateUrl: './dialogue-result-management.component.html',
  styleUrls: ['./dialogue-result-management.component.scss'],
})
export class DialogueResultManagementComponent implements OnInit {
  baseStepCode: string = 'COMPLAIN_RECEIVE';

  constructor(private _userPermissionService: UserPermissionService) {}

  ngOnInit(): void {
    this.checkPermission();
  }

	handleChangeTab($event) {}

  checkPermission() {
    this._userPermissionService.checkPermissionToAccessBPPage(
      this.baseStepCode
    );
  }
}
