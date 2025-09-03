import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpEvent, HttpRequest, HttpHandler } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CookieService } from 'ngx-cookie-service';

@Injectable()
export class AppInterceptor implements HttpInterceptor {
  constructor(private _cookieService: CookieService) {}

  intercept(httpRequest: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let token = this._cookieService.get(CacheConst.USER_TOKEN);
    const Authorization = 'Bearer ' + token
    return next.handle(httpRequest.clone({ setHeaders: { Authorization } }));
  }
}