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
    private routerService: Router,
    private basicService: BasicService,
    private authService: AuthService
  ) {
    this.isEnt = this.authService.isEnt();
    this.homeUrl = this.isEnt
      ? SystemRoutingEnum.ENT_ROLE_HOME
      : SystemRoutingEnum.HOME;
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    return this.isPOCEnvironment();
  }

  canLoad(): boolean {
    return this.isPOCEnvironment();
  }

  isPOCEnvironment() {
    const isPOCEnvironment = this.basicService.isPOCEnvironment();
    if (isPOCEnvironment) {
      this.routerService.navigate([this.homeUrl]);
      return false;
    }

    return true;
  }
}
