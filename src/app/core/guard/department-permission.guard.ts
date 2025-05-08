import { Injectable } from '@angular/core';
import {
  CanActivateChild,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { LogService } from '../services/basic/log.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DepartmentPermissionGuard implements CanActivateChild {
  constructor(
    private _routerService: Router,
    private _logService: LogService
  ) {}

  canActivateChild(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    return this._logService.checkDepartmentPermission({ path: state.url }).pipe(
      map((response: ApiReturnModel) => {
        if (response.code === -1)
          this._routerService.navigate([`${SystemRoutingEnum.ERROR}/404`]);
        return response.code === 1;
      }),
      catchError((err: any, caught: Observable<boolean>) => {
        this._routerService.navigate([`${SystemRoutingEnum.ERROR}/404`]);
        return of(false);
      })
    );
  }
}
