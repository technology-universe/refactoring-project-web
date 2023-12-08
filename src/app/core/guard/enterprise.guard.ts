import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanLoad,
  RouterStateSnapshot,
} from '@angular/router';
import { AuthService } from '@core/services/auth/auth.service';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';

@Injectable({
  providedIn: 'root',
})
export class EntGuard implements CanActivate, CanLoad {
  constructor(
    private _authService: AuthService,
    private _routerService: Router
  ) {}

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean> {
    const isEnt = this._authService.isEnt();
    return isEnt;
  }

  canLoad(): boolean {
    const isEnt = this._authService.isEnt();
    if (!isEnt)
      this._routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
    return isEnt;
  }
}
