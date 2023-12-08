import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanLoad,
  RouterStateSnapshot,
} from '@angular/router';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { CacheConst } from '../constant/AnyConstant';
import { CacheAll } from '../lib/cache';
import { BasicService } from '../services/basic/basic.service';
import { AuthService } from '../services/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class UserAgreementGuard implements CanActivate, CanLoad {
  isPOCEnvironment: boolean = false;
  isEnt: boolean = false;
  homeUrl: string = '';

  constructor(
    private _routerService: Router,
    private _basicService: BasicService,
    private _authService: AuthService
  ) {
    this.isPOCEnvironment = this._basicService.isPOCEnvironment();
    this.isEnt = this._authService.isEnt();
    this.homeUrl = this.isEnt
      ? SystemRoutingEnum.ENT_ROLE_HOME
      : SystemRoutingEnum.HOME;
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    if (this.isPOCEnvironment) return true;
    const cookieValue = CacheAll.getCookie(CacheConst.IS_AGREE);
    if (!cookieValue) return false;
    const isAgree = Boolean(JSON.parse(cookieValue));
    return isAgree;
  }

  canLoad(): boolean {
    if (this.isPOCEnvironment) return true;
    const cookieValue = CacheAll.getCookie(CacheConst.IS_AGREE);
    if (!cookieValue) {
      this._routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
      return false;
    }
    const isAgree = Boolean(JSON.parse(cookieValue));
    if (!isAgree)
      this._routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
    return isAgree;
  }
}
