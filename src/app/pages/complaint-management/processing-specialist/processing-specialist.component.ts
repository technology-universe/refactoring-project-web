import { Component, OnInit } from '@angular/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-processing-specialist',
  templateUrl: './processing-specialist.component.html',
  styleUrls: ['./processing-specialist.component.scss'],
})
export class ProcessingSpecialistComponent implements OnInit {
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
