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
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ParamModel } from '@app/shared/models/param.model';
import { ParamService } from '../services/system/param.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard
  extends MenuPermissionGuard
  implements CanActivate, CanLoad, CanActivateChild
{
  constructor(
    private _toastrService: ToastrService,
    public authService: AuthService,
    public routerService: Router,
    public mainService: MainService,
    private _paramService: ParamService
  ) {
    super(authService, mainService, routerService);
  }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean> {
    const isLogin = this.authService.isLoginUser();
    if (!isLogin) return this.isAuth();
    await this._getParamByCondition();
    await this._getFeatureParamByCondition();
    return await super.canActivate(route, state);
  }

  canLoad(): boolean {
    const isLogin = this.authService.isLoginUser();
    if (!isLogin) {
      // const userSession = CacheAll.getCookie(CacheConst.USER_SESSION);
      // if (userSession) CacheAll.deleteCookie(CacheConst.USER_SESSION);
      this.routerService.navigate([SystemRoutingEnum.AUTH], {});
    }
    return isLogin;
  }

  async canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean> {
    const isLogin = this.authService.isLoginUser();
    if (!isLogin) return this.isAuth();
    await this._getParamByCondition();
    await this._getFeatureParamByCondition();
    return await super.canActivateChild(childRoute, state);
  }

  isAuth() {
    const isLogin = this.authService.isLoginUser();
    if (!isLogin) {
      // const userSession = CacheAll.getCookie(CacheConst.USER_SESSION);
      // if (userSession) {
      //   CacheAll.deleteCookie(CacheConst.USER_SESSION);
      //   this._toastrService.warning(
      //     'Đã hết phiên đăng nhập. Vui lòng đăng nhập để sử dụng phần mềm!'
      //   );
      // } else {
      this._toastrService.warning('Vui lòng đăng nhập để sử dụng phần mềm!');
      // }
      CacheAll.clearSystemConfig();
      this.routerService.navigate([SystemRoutingEnum.AUTH], {});
    }
    return isLogin;
  }

  private async _getParamByCondition() {
    try {
      const userArea = JSON.parse(CacheAll.getCookie(CacheConst.USER_AREA));
      if (!userArea) throw new Error('No user area');
    } catch (error) {
      const domainId = CacheAll.getCookie(CacheConst.DOMAIN_ID);
      const promise = await this._paramService
        .getByCondition({
          code: 'THAMSO_RANHGIOI',
          catParameterCode: 'THAMSO_RANHGIOI',
          domainId: domainId,
        })
        .toPromise();
      const res = promise as ApiReturnModel;
      if (res.code !== 0) return;
      const data = res.data as ParamModel;
      const value = JSON.parse(data.value);
      CacheAll.setCookie(CacheConst.PROVINCE_ID, value.provinceId, 0);
      CacheAll.setCookie(CacheConst.USER_AREA, data.value, 0);
      CacheAll.setCookie(CacheConst.BOUNDARY_PARAMS, data.value, 0);
    }
  }

  private async _getFeatureParamByCondition() {
    try {
      const userFeature = JSON.parse(
        CacheAll.getCookie(CacheConst.USER_FEATURE)
      );
      if (!userFeature) throw new Error('No user feature');
    } catch (error) {
      const domainId = CacheAll.getCookie(CacheConst.DOMAIN_ID);
      const promise = await this._paramService
        .getByCondition({
          code: 'THAMSO_TINH',
          catParameterCode: 'THAMSO_TINH',
          domainId: domainId,
        })
        .toPromise();
      const res = promise as ApiReturnModel;
      if (res.code !== 0) return;
      const data = res.data as ParamModel;
      CacheAll.setCookie(CacheConst.USER_FEATURE, data.value, 0);
    }
  }
}
