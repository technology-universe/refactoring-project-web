import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpEvent,
  HttpRequest,
  HttpHandler,
  HTTP_INTERCEPTORS,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router, UrlSerializer } from '@angular/router';

@Injectable()
export class ParameterConfigInterceptor implements HttpInterceptor {
  constructor(private _router: Router, private _urlSerializer: UrlSerializer) {}

  intercept(
    httpRequest: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const urlWithParams = new URL(httpRequest.urlWithParams);
    const params = urlWithParams.searchParams;
    const validParams = Array.from<[string, string]>(params as any)
      ?.filter(
        ([key, value]) =>
          key &&
          value &&
          key?.toLowerCase() !== 'noload' &&
          !['null', 'undefined'].includes(value)
      )
      ?.reduce((params, [key, value]) => ({ ...params, [key]: value }), {});

    const urlTree = this._router.createUrlTree([''], {
      queryParams: validParams,
    });
    const urlTreeSerialize = this._urlSerializer.serialize(urlTree);
    const url = urlWithParams.origin.concat(
      urlWithParams.pathname,
      urlTreeSerialize === '/'
        ? ''
        : urlTreeSerialize.replace(
            '/?',
            urlWithParams.pathname.indexOf('?') === -1 ? '?' : '&'
          )
    );

    const clonedRequest = httpRequest.clone({
      url: url,
    });

    return next.handle(clonedRequest);
  }
}

/**
 * Provider POJO for the interceptor
 */
export const ParameterInterceptorProvider = {
  provide: HTTP_INTERCEPTORS,
  useClass: ParameterConfigInterceptor,
  multi: true,
};
