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
    private routerService: Router,
    private basicService: BasicService,
    private authService: AuthService
  ) {
    this.isPOCEnvironment = this.basicService.isPOCEnvironment();
    this.isEnt = this.authService.isEnt();
    this.homeUrl = this.isEnt
      ? SystemRoutingEnum.ENT_ROLE_HOME
      : SystemRoutingEnum.HOME;
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    return this.isAgree();
  }

  canLoad(): boolean {
    return this.isAgree();
  }

  isAgree() {
    if (this.isPOCEnvironment) return true;

    const cookieValue = CacheAll.getCookie(CacheConst.IS_AGREE);
    if (!cookieValue) {
      this.routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
      return false;
    }
    const isAgree = Boolean(JSON.parse(cookieValue));
    if (!isAgree) {
      this.routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
      return false;
    }
    return true;
  }
}
