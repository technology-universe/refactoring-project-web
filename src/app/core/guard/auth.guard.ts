import { Injectable } from '@angular/core';
import {
  CanActivate,
  CanLoad,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { AuthService } from '@core/services/auth/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CacheAll } from '../lib/cache';
import { CacheConst } from '../constant/AnyConstant';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { MenuPermissionGuard } from './menu-permission.guard';
import { MainService } from '../services/main/main.service';
import { MenuStateService } from '../services/state/menu-state.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard
  extends MenuPermissionGuard
  implements CanActivate, CanLoad
{
  currentUrl: string = '';

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    public routerService: Router,
    public mainService: MainService,
    public menuStateService: MenuStateService
  ) {
    super(mainService, routerService, menuStateService);
  }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean> {
    this.currentUrl = this.routerService.url;
    let userSession = CacheAll.getCookie(CacheConst.USER_SESSION);
    if (this._authService.isLoginUser()) {
      return await super.canActivate(route, state);
      // return true;
    } else {
      if (userSession) {
        CacheAll.deleteCookie(CacheConst.USER_SESSION);
        this._toastrService.warning(
          'Đã hết phiên đăng nhập. Vui lòng đăng nhập để sử dụng phần mềm!'
        );
      } else {
        this._toastrService.warning('Vui lòng đăng nhập để sử dụng phần mềm!');
      }
      this.routerService.navigate([SystemRoutingEnum.AUTH], {
        queryParams: { redirectUrl: this.currentUrl },
      });
      return false;
    }
  }

  canLoad(): boolean {
    this.currentUrl = this.routerService.url;
    let userSession = CacheAll.getCookie(CacheConst.USER_SESSION);
    if (this._authService.isLoginUser()) return true;
    else {
      if (userSession) {
        CacheAll.deleteCookie(CacheConst.USER_SESSION);
        this._toastrService.warning(
          'Đã hết phiên đăng nhập. Vui lòng đăng nhập để sử dụng phần mềm!'
        );
      } else {
        this._toastrService.warning('Vui lòng đăng nhập để sử dụng phần mềm!');
      }
      this.routerService.navigate([SystemRoutingEnum.AUTH], {
        queryParams: { redirectUrl: this.currentUrl },
      });
      return false;
    }
  }
}
