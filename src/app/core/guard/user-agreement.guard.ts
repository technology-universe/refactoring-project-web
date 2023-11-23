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

@Injectable({
  providedIn: 'root',
})
export class UserAgreementGuard implements CanActivate, CanLoad {
  constructor(private routerService: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    const isAgree = this.isAgree();
    if (!isAgree) {
      this.routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
      return false;
    }

    return true;
  }

  canLoad(): boolean {
    const isAgree = this.isAgree();
    if (!isAgree) {
      this.routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
      return false;
    }

    return true;
  }

  isAgree() {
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
