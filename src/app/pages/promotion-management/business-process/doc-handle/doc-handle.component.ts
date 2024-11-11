import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { BPService } from '@app/pages/promotion-management/shared/services/bp.service';


@Component({
  selector: 'app-doc-handle',
  templateUrl: './doc-handle.component.html',
  styleUrls: ['./doc-handle.component.scss']
})
export class DocHandleComponent implements OnInit {
  baseStepCode: string = "DOC_HANDLE";

  constructor(private userPermissionService: UserPermissionService, private authService: AuthService, public activatedRoute: ActivatedRoute, public toast: ToastrService,
    public translate: TranslateService, private bpService: BPService, private routerService: Router) { }

  ngOnInit(): void {
    this.checkPermission();
  }

  checkPermission() {
    this.userPermissionService.checkPermissionToAccessBPPage(this.baseStepCode);
  }

}
