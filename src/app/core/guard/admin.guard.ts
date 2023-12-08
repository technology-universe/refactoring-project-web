import { Injectable } from '@angular/core';
import { CanActivate, CanLoad } from '@angular/router';
import { AuthService } from '@core/services/auth/auth.service';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';

@Injectable({
  providedIn: 'root',
})
export class AdminGuard implements CanActivate, CanLoad {
  constructor(
    private _authService: AuthService,
    private _routerService: Router
  ) {}

  canActivate(): boolean {
    const isAdmin = this._authService.isAdmin();
    return isAdmin;
  }

  canLoad(): boolean {
    const isAdmin = this._authService.isAdmin();
    if (!isAdmin)
      this._routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
    return isAdmin;
  }
}
