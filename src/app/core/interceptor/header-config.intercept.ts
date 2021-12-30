import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpEvent, HttpRequest, HttpHandler, HTTP_INTERCEPTORS } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable()
export class HeaderConfigInterceptor implements HttpInterceptor {

  intercept(httpRequest: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    const Authorization = 'Bearer ' + token
    return next.handle(httpRequest.clone({ setHeaders: { Authorization } }));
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