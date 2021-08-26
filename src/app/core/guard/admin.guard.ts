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
  currentUrl: string = ""

  constructor(private authService: AuthService, public routerService: Router, public toast: ToastrService, public translate:TranslateService) {}  

  canActivate() :boolean {
    //get current user and check valid token
    //check token if need
    this.currentUrl = this.routerService.url;

    if (this.authService.isLoginUser()) {
      if (this.authService.isAdmin()) return true;
      else {
        this.routerService.navigate(["error/401"]);
      return false;
      }
    }
    else {
      this.toast.warning("Đã hết phiên đăng nhập. Vui lòng đăng nhập lại để sử dụng phần mềm!");
      this.routerService.navigate(["auth"], {queryParams: {redirectUrl: this.currentUrl}});
      return false;
    }
  }

  canLoad() :boolean {
    this.currentUrl = this.routerService.url;
    
    if (this.authService.isLoginUser()) {
      if (this.authService.isAdmin()) return true;
      else {
        this.routerService.navigate(["error/401"]);
      return false;
      }
    }
    else {
      this.toast.warning("Đã hết phiên đăng nhập. Vui lòng đăng nhập lại để sử dụng phần mềm!");
      this.routerService.navigate(["auth"], {queryParams: {redirectUrl: this.currentUrl}});
      return false;
    }
  }
}
