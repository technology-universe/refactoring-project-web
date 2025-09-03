import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpEvent,
  HttpRequest,
  HttpHandler,
  HTTP_INTERCEPTORS,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { CacheAll } from '../lib/cache';
import { CacheConst } from '../constant/AnyConstant';
import { CookieService } from 'ngx-cookie-service';

@Injectable()
export class ProvinceParameterConfigInterceptor implements HttpInterceptor {
  constructor(private _cookieService: CookieService) {}

  intercept(
    httpRequest: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const provinceId = this._cookieService.get(CacheConst.PROVINCE_ID);
    const decodeURL = decodeURIComponent(httpRequest.urlWithParams);
    const validURL = decodeURL?.replace(/{provinceid}/gi, provinceId);
    const clonedRequest = httpRequest.clone({
      url: validURL,
    });
    return next.handle(clonedRequest);
  }
}

/**
 * Provider POJO for the interceptor
 */
export const ProvinceParameterInterceptorProvider = {
  provide: HTTP_INTERCEPTORS,
  useClass: ProvinceParameterConfigInterceptor,
  multi: true,
};
