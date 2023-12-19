import { Injectable } from '@angular/core';
import { CanActivate, CanLoad, CanActivateChild } from '@angular/router';
import { AuthService } from '@core/services/auth/auth.service';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';

@Injectable({
  providedIn: 'root',
})
export class AdminGuard implements CanActivate, CanLoad, CanActivateChild {
  private readonly _IS_ADMIN: boolean = false;

  constructor(
    private _authService: AuthService,
    private _routerService: Router
  ) {
    this._IS_ADMIN = _authService.isAdmin();
  }

  canLoad(): boolean {
    return this.isAdmin();
  }

  canActivate(): boolean {
    return this.isAdmin();
  }

  canActivateChild(): boolean {
    return this.isAdmin();
  }

  isAdmin() {
    if (!this._IS_ADMIN)
      this._routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
    return this._IS_ADMIN;
  }
}
