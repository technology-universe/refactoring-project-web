import { Component, OnInit } from '@angular/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-resolving-complaint',
  templateUrl: './resolving-complaint.component.html',
  styleUrls: ['./resolving-complaint.component.scss'],
})
export class ResolvingComplaintComponent implements OnInit {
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
