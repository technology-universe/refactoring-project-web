import { Component, OnInit } from '@angular/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-verify-complaint-content',
  templateUrl: './verify-complaint-content.component.html',
  styleUrls: ['./verify-complaint-content.component.scss'],
})
export class VerifyComplaintContentComponent implements OnInit {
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
