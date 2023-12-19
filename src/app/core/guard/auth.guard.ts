import { Injectable } from '@angular/core';
import {
  CanActivate,
  CanLoad,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  CanActivateChild,
} from '@angular/router';
import { AuthService } from '@core/services/auth/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CacheAll } from '../lib/cache';
import { CacheConst } from '../constant/AnyConstant';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { MenuPermissionGuard } from './menu-permission.guard';
import { MainService } from '../services/main/main.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard
  extends MenuPermissionGuard
  implements CanActivate, CanLoad, CanActivateChild
{
  private readonly _IS_LOGIN: boolean = false;

  constructor(
    private _toastrService: ToastrService,
    public authService: AuthService,
    public routerService: Router,
    public mainService: MainService
  ) {
    super(authService, mainService, routerService);
    this._IS_LOGIN = authService.isLoginUser();
  }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean> {
    if (!this._IS_LOGIN) return this.isAuth();
    return await super.canActivate(route, state);
  }

  async canLoad(): Promise<boolean> {
    if (!this._IS_LOGIN) return this.isAuth();
    return await super.canLoad();
  }

  async canActivateChild(): Promise<boolean> {
    if (!this._IS_LOGIN) return this.isAuth();
    return await super.canActivateChild();
  }

  isAuth() {
    if (!this._IS_LOGIN) {
      const userSession = CacheAll.getCookie(CacheConst.USER_SESSION);
      if (userSession) {
        CacheAll.deleteCookie(CacheConst.USER_SESSION);
        this._toastrService.warning(
          'Đã hết phiên đăng nhập. Vui lòng đăng nhập để sử dụng phần mềm!'
        );
      } else {
        this._toastrService.warning('Vui lòng đăng nhập để sử dụng phần mềm!');
      }
      const currentUrl = this.routerService.url;
      this.routerService.navigate([SystemRoutingEnum.AUTH], {
        queryParams: { redirectUrl: currentUrl },
      });
    }
    return this._IS_LOGIN;
  }
}
