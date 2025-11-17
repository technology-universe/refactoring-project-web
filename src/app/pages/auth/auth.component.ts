import { Component } from '@angular/core';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { CacheAll } from '@app/core/lib/cache';
import { isSTG } from '@app/core/lib/check-province-code';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
})
export class AuthComponent {
  readonly INFORMATION = GlobalVariables.information;
  isSTG = isSTG;

  constructor(private _authService: AuthService) {}

  ngAfterViewInit(): void {
    const isLogin = this._authService.isLoginUser();
    if (!isLogin) CacheAll.clearSystemConfig();
  }
}
