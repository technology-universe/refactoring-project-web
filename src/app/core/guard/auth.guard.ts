import { Injectable } from '@angular/core';
import { CanActivate, CanLoad, Route, UrlSegment, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '@core/services/auth/auth.service';
import { Router, NavigationEnd } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';


@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanLoad {

  constructor(private authService: AuthService, public routerService: Router, public toast: ToastrService, public translate:TranslateService) {}  

  canActivate() :boolean {
    //get current user and check valid token
    //check token if need
    if (this.authService.isLoginUser()) return true;
    else {
      this.routerService.navigate(["auth"]);
      this.toast.warning("Vui lòng đăng nhập để sử dụng phần mềm!");
      return false;
    }
  }

  canLoad() :boolean {
    if (this.authService.isLoginUser()) return true;
    else {
      this.routerService.navigate(["auth"]);
      this.toast.warning("Vui lòng đăng nhập để sử dụng phần mềm!");
      return false;
    }
  }
}
