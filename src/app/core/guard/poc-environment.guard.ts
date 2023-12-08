import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanLoad,
  RouterStateSnapshot,
} from '@angular/router';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { BasicService } from '../services/basic/basic.service';
import { AuthService } from '../services/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class POCEnvironmentGuard implements CanActivate, CanLoad {
  isEnt: boolean = false;
  homeUrl: string = '';

  constructor(
    private _routerService: Router,
    private _basicService: BasicService,
    private _authService: AuthService
  ) {
    this.isEnt = this._authService.isEnt();
    this.homeUrl = this.isEnt
      ? SystemRoutingEnum.ENT_ROLE_HOME
      : SystemRoutingEnum.HOME;
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    const isPOCEnvironment = this._basicService.isPOCEnvironment();
    return isPOCEnvironment;
  }

  canLoad(): boolean {
    const isPOCEnvironment = this._basicService.isPOCEnvironment();
    if (!isPOCEnvironment) this._routerService.navigate([this.homeUrl]);
    return isPOCEnvironment;
  }
}
