import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpEvent, HttpRequest, HttpHandler } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

@Injectable()
export class AppInterceptor implements HttpInterceptor {

  intercept(httpRequest: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    const Authorization = 'Bearer ' + token
    return next.handle(httpRequest.clone({ setHeaders: { Authorization } }));
  }
  // intercept(req: HttpRequest<any>, next: HttpHandler):
  //   Observable<HttpEvent<any>> {

  //     req = req.clone({
  //       withCredentials: false
  //     });

  //     return next.handle(req);
  // }
}