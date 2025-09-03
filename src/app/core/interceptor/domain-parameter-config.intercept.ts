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
export class DomainParameterConfigInterceptor implements HttpInterceptor {
  constructor(private _cookieService: CookieService) {}

  intercept(
    httpRequest: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const domainId = this._cookieService.get(CacheConst.DOMAIN_ID);
    const decodeURL = decodeURIComponent(httpRequest.urlWithParams);
    const validURL = decodeURL?.replace(/{domainid}/gi, domainId);
    const clonedRequest = httpRequest.clone({
      url: validURL,
    });
    return next.handle(clonedRequest);
  }
}

/**
 * Provider POJO for the interceptor
 */
export const DomainParameterInterceptorProvider = {
  provide: HTTP_INTERCEPTORS,
  useClass: DomainParameterConfigInterceptor,
  multi: true,
};
