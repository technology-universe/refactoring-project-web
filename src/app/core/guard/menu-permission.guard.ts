import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanLoad,
  RouterStateSnapshot,
} from '@angular/router';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { MainService } from '../services/main/main.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '../services/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class MenuPermissionGuard implements CanActivate, CanLoad {
  constructor(
    public authService: AuthService,
    public mainService: MainService,
    public routerService: Router
  ) {}

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean> {
    const navigateUrl = state.url;
    if (
      navigateUrl.includes(`${SystemRoutingEnum.AUTH}`) ||
      navigateUrl.includes(`${SystemRoutingEnum.ERROR}`)
    )
      return true;

    const urlWithoutParam = navigateUrl.split('?');
    const menuArray = urlWithoutParam[0]
      .split('/')
      .filter((element) => element);

    const validUrl = menuArray.slice(0, 2).join('/');

    const hasPermission = await this.hasPermission(validUrl);
    const isOtherRole = this.isOtherRole();
    const isMapPage = validUrl.includes(
      `${SystemRoutingEnum.DATA_MANAGEMENT}/maps`
    );
    if (!hasPermission) {
      if (isOtherRole && isMapPage) {
        this.routerService.navigate([`${SystemRoutingEnum.USER_PROFILE}`]);
        return true;
      }
      this.routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
    }
    return hasPermission;
  }

  canLoad(): boolean {
    return true;
  }

  async hasPermission(path) {
    const promise = await this.mainService
      .checkMenuPermission(path)
      .toPromise();
    const response = promise as ApiReturnModel;
    return response.code === 0;
  }

  isOtherRole() {
    const isAdmin = this.authService.isAdmin();
    const isEnt = this.authService.isEnt();
    const result = !isAdmin && !isEnt;
    return result;
  }
}
