import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'app-error401',
  templateUrl: './error401.component.html',
  styleUrls: ['./error401.component.scss']
})
export class Error401Component implements OnInit {
  userRole: string = "";
  constructor(private route: Router, private authService: AuthService) { }

  ngOnInit(): void {
    this.userRole = this.authService.getCurrentRole();
  }

  back(){
    let redirectUrl = '';
    if (this.userRole == 'ENTERPRISE') {
      redirectUrl = SystemRoutingEnum.BUSINESS_REPORT;
    }
    if (this.userRole == 'ADMIN') {
      redirectUrl = `${SystemRoutingEnum.DATA_MANAGEMENT}/maps`;
    }
    if (!this.userRole) {
      redirectUrl = `${SystemRoutingEnum.AUTH}`;
    }
    this.route.navigate([redirectUrl], {queryParams: {}});
    // this.route.navigate([redirectUrl], {queryParams: {}}).then(() => {
    //   window.location.reload();
    // });
  }

}
