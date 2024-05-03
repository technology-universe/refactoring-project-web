import { Component, OnInit } from '@angular/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-submit-department-leader',
  templateUrl: './submit-department-leader.component.html',
  styleUrls: ['./submit-department-leader.component.scss'],
})
export class SubmitDepartmentLeaderComponent implements OnInit {
  baseStepCode: string = 'COMPLAIN_LEADER_DEPARMENT_COORDINATE';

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
