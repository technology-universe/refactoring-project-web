import { Component, OnInit } from '@angular/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-resolving-decision-management',
  templateUrl: './resolving-decision-management.component.html',
  styleUrls: ['./resolving-decision-management.component.scss'],
})
export class ResolvingDecisionManagementComponent implements OnInit {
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
