import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanLoad,
  Route,
  Router,
  RouterStateSnapshot,
  UrlSegment,
} from '@angular/router';
import { BasicService } from '../services/basic/basic.service';
import { SystemRoutingEnum } from '@app/shared/enums/routing.enum';

@Injectable({
  providedIn: 'root',
})
export class AreaGuard implements CanActivate, CanLoad {
  currentUrl: string = '';

  constructor(
    private _basicService: BasicService,
    private _routerService: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    const provinceCode = route.data['provinceCode'] as string;
    // const result = this._basicService.isActiveForArea(provinceCode);
    const result = true;

    if (!result) {
      this._routerService.navigate([`${SystemRoutingEnum.ERROR}/404`]);
    }
    return result;
  }

  canLoad(route: Route, segments: UrlSegment[]): boolean {
    const provinceCode = route.data['provinceCode'] as string;
    // const result = this._basicService.isActiveForArea(provinceCode);
    const result = true;

    if (!result) {
      this._routerService.navigate([`${SystemRoutingEnum.ERROR}/404`]);
    }
    return result;
  }
}
