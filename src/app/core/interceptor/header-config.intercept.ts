import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpEvent, HttpRequest, HttpHandler, HTTP_INTERCEPTORS } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@core/constant/AnyConstant';

@Injectable()
export class HeaderConfigInterceptor implements HttpInterceptor {
  intercept(httpRequest: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    return next.handle(httpRequest.clone({ setHeaders: { 
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      } 
    }));
  }
}

/**
 * Provider POJO for the interceptor
 */
 export const HeaderInterceptorProvider = {
    provide: HTTP_INTERCEPTORS,
    useClass: HeaderConfigInterceptor,
    multi: true
};