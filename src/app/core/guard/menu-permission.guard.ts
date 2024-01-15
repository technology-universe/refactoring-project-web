import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanActivateChild,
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
export class MenuPermissionGuard
  implements CanActivate, CanLoad, CanActivateChild
{
  constructor(
    public authService: AuthService,
    public mainService: MainService,
    public routerService: Router
  ) {}

  async canLoad(): Promise<boolean> {
    return await this.hasPermission();
  }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean> {
    return await this.hasPermission();
  }

  async canActivateChild(): Promise<boolean> {
    return await this.hasPermission();
  }

  async hasPermission() {
    const validUrl = this.getValidUrl();
    if (
      validUrl.includes(`${SystemRoutingEnum.AUTH}`) ||
      validUrl.includes(`${SystemRoutingEnum.ERROR}`)
    )
      return true;

    const hasPermission = await this.checkMenuPermission(validUrl);
    if (!hasPermission) return this.navigateDefaultPage(validUrl);
    return hasPermission;
  }

  async checkMenuPermission(url: string) {
    const promise = await this.mainService.checkMenuPermission(url).toPromise();
    const response = promise as ApiReturnModel;
    return response.code === 0;
  }

  isOtherRole() {
    const isAdmin = this.authService.isAdmin();
    const isEnt = this.authService.isEnt();
    const result = !isAdmin && !isEnt;
    return result;
  }

  getValidUrl(): string {
    const extractedUrl = this.routerService.getCurrentNavigation().extractedUrl;
    const navigateUrl = this.routerService.serializeUrl(extractedUrl);
    const urlWithoutParam = navigateUrl.split('?');
    const menuArray = urlWithoutParam[0]
      .split('/')
      .filter((element) => element);
    const endRouteIndex = menuArray?.length > 2 ? 2 : 1;
    const validUrl = menuArray.slice(0, endRouteIndex).join('/');
    return validUrl;
  }

  navigateDefaultPage(url: string) {
    const isOtherRole = this.isOtherRole();
    const isMapPage = url.includes(`${SystemRoutingEnum.DATA_MANAGEMENT}/maps`);
    if (isOtherRole && isMapPage)
      this.routerService.navigate([`${SystemRoutingEnum.USER_PROFILE}`]);
    this.routerService.navigate([`${SystemRoutingEnum.ERROR}/401`]);
    return isOtherRole && isMapPage;
  }
}
