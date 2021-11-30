import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { BPService } from '@app/pages/major-handling/shared/services/bp.service';
import { BaseStepModel } from '@app/pages/major-handling/shared/models/bp.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-doc-approve',
  templateUrl: './doc-approve.component.html',
  styleUrls: ['./doc-approve.component.scss']
})
export class DocApproveComponent implements OnInit {
  baseStepCode: string = "DOC_APPROVE";

  constructor(private userPermissionService: UserPermissionService, private authService: AuthService, public activatedRoute: ActivatedRoute, public toast: ToastrService, 
    public translate: TranslateService, private bpService: BPService, private routerService: Router) { }

  ngOnInit(): void {
    this.checkPermission();
  }

  //#region check permission to access page
  checkPermission() {
    this.userPermissionService.checkPermissionToAccessBPPage(this.baseStepCode);
  }
  //#endregion
}
