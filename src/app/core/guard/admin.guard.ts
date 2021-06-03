import { Injectable } from '@angular/core';
import { CanActivate, CanLoad } from '@angular/router';
import { AuthService } from '@core/services/auth/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';


@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate, CanLoad {

  constructor(private authService: AuthService, public routerService: Router, public toast: ToastrService, public translate:TranslateService) {}  

  canActivate() :boolean {
    //get current user and check valid token
    //check token if need
    if (this.authService.isLoginUser()) {
      if (this.authService.isAdmin()) return true;
      else {
        this.routerService.navigate(["error/401"]);
      return false;
      }
    }
    else {
      this.toast.warning("Vui lòng đăng nhập để sử dụng phần mềm");
      this.routerService.navigate(["auth"])
      return false;
    }
  }

  canLoad() :boolean {
    if (this.authService.isLoginUser()) {
      if (this.authService.isAdmin()) return true;
      else {
        this.routerService.navigate(["error/401"]);
      return false;
      }
    }
    else {
      this.toast.warning("Vui lòng đăng nhập để sử dụng phần mềm");
      this.routerService.navigate(["auth"])
      return false;
    }
  }
}
